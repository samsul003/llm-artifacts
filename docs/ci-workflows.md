# CI Workflows

## Table of Contents

- [Goal](#goal)
- [Structure](#structure)
- [Config Action](#config-action)
- [Actions](#actions)
- [Scripts](#scripts)
- [CI Pipeline](#ci-pipeline)
- [Workflows](#workflows)

---

## Goal

Reusable CI actions for artifact versioning and npm publishing: one Node config (`repo-config`) and shared actions that work for every artifact and extension. Every push first passes the checks (lint and tests), and only then do the versioning jobs run.

---

## Structure

```
.github/
  actions/
    repo-config/
      action.yml           ← Node version for the release jobs
    shared/
      bump-prerelease-version/
        action.yml
      bump-release-version/
        action.yml
      detect-changed-artifacts/
        action.yml
      generate-github-app-token/
        action.yml
      install-dependencies/
        action.yml
      release-version/
        action.yml
      test/
        action.yml
  workflows/
    pipeline-on-production.yml        ← push to main
    pipeline-on-stage.yml             ← push to any other branch
    release-on-production.yml      ← reusable, called by pipeline-on-production
    release-on-stage.yml           ← reusable, called by pipeline-on-stage
    manual-npm-publish-on-failure.yml ← run by hand after a failed npm publish
tooling/
  artifacts/
    checkMarketplaceEntries.ts
    checkPackageVisibility.ts
    checkSharedDependencies.ts
    listArtifactManifests.ts
    listArtifacts.ts
    listWorkspacePackages.ts
    isSharedDir.ts
    constants/
    types/
  release/
    bumpVersion.ts
    classifyCommits.ts
    createPrereleaseVersion.ts
    setArtifactVersion.ts
    constants/
    types/
  lint/
    oxlintConfig.test.ts
  (each script has a *.test.ts next to it)
vitest.config.ts   ← also runs packages/**/*.test.ts
```

---

## Config Action

`repo-config/action.yml` outputs `node-version` → `26`. The release workflows use it to set up Node. Artifacts are found from the `workspaces` of the root `package.json`, and a private package is skipped, so the config holds no path.

Workflow usage:

```yaml
- name: config loader
  id: config-loader
  uses: ./.github/actions/repo-config

- uses: actions/setup-node@v7
  with:
    node-version: ${{ steps.config-loader.outputs.node-version }}
```

`shared/install-dependencies` and `shared/test` do not use `repo-config` and take the Node version from `engines.node` in `package.json`.

---

## Actions

| Action                             | Inputs                                                                | Outputs        | Purpose                                                                                                                                                                                                                             |
| ---------------------------------- | --------------------------------------------------------------------- | -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `repo-config`                      | —                                                                     | `node-version` | Node version for the release jobs                                                                                                                                                                                                   |
| `shared/detect-changed-artifacts`  | —                                                                     | `artifacts`    | List the artifacts whose folder changed since their own last tag `<name>/v*`, as JSON `{ name, dir }` items. Needs `fetch-depth: 0` and Node                                                                                        |
| `shared/bump-prerelease-version`   | `artifacts-json`, `branch`, `commit-sha`, `github-token`, `npm-token` | —              | Build the prerelease version, publish a patched copy to npm under `canary`, create an annotated tag and a GitHub prerelease with the patched manifest as asset — without modifying the branch                                       |
| `shared/bump-release-version`      | `artifacts-json`                                                      | `releases`     | For each artifact, derive the semver bump from its commits and write the new version to every manifest. An artifact with no `feat`, `fix` or breaking commit is skipped. `releases` maps artifact name to new version, `{}` if none |
| `shared/generate-github-app-token` | `client-id`, `private-key`                                            | `token`        | Create a short-lived installation token for the release GitHub App                                                                                                                                                                  |
| `shared/install-dependencies`      | —                                                                     | —              | Set up Node from `package.json`, install dependencies and save `node_modules` to the Actions cache (key: hash of `package-lock.json`). Run `actions/checkout` first                                                                 |
| `shared/test`                      | —                                                                     | —              | Run every check that gates a merge, in the order listed below the table. Run `actions/checkout` with `fetch-depth: 0` first                                                                                                         |
| `shared/release-version`           | `releases-json`, `artifacts-json`, `github-token`, `npm-token`        | —              | Restore marketplace sources to relative paths, refresh `package-lock.json`, make one release commit for all artifacts, then publish each to npm (skipping a version already there), tag it and create a GitHub Release              |

**Steps of `shared/test`**

1. `restore node_modules` restores the cache and fails on a miss.
2. `detect secret leaks` scans the full git history with Betterleaks, installed with `go install` at a pinned version.
3. `lint files` runs `npm run lint:files`.
4. `install actionlint` installs `actionlint` at a pinned version.
5. `lint workflows` runs `npm run lint:workflows`.
6. `lint marketplace` runs `node tooling/artifacts/checkMarketplaceEntries.ts`.
7. `lint package visibility` runs `node tooling/artifacts/checkPackageVisibility.ts` and fails on a private package outside `packages/shared`, or a public one inside it.
8. `lint shared dependencies` runs `node tooling/artifacts/checkSharedDependencies.ts` and fails when a publishable package lists a shared package in `dependencies`.
9. `validate marketplace` runs `npx claude plugin validate . --strict`, with the Claude Code CLI pinned in `package.json`, and fails on a reserved plugin name, such as one that starts with `claude-`, and on any warning.
10. `lint source code` runs `npm run lint:source-code`.
11. `verify extension build` runs `npm run build:extensions` and fails if `git diff --exit-code -- packages/extensions` finds a difference.
12. `run tests` runs `npm test`, which runs the Vitest tests and type-checks every project (see [TypeScript and Vite config](typescript-config.md)).
13. `run claude plugin tests` runs `npm run test:claude`.

[Testing and Linting](testing-and-linting.md) lists the commands to run on your machine.

---

## Scripts

The code that the workflows run lives in `tooling/` at the repo root, one folder per job: `release`, `artifacts` and `lint`.

- Each script exports its function, runs from the command line only when run directly, and has a `*.test.ts` file next to it.
- Each job has its own `constants/` and `types/` folders, such as the commit type and version regexes in `tooling/release/constants/`.
- Each folder has an `index.ts`. Scripts import from `./constants/index.ts` and `./types/index.ts`, because Node needs the full path.
- Tooling imports no package from `packages/`, and lint fails if it does.

Node runs the `.ts` files directly and removes the types, so it never reports a type error. `npm test` type-checks the projects with `tsc -b` through the `typecheck` setting of `vitest.config.ts`, and `npm run lint:types` runs the same check without the tests, for a quick check on your machine.

CI does not run `npm run lint:types`. [TypeScript and Vite config](typescript-config.md) explains the projects it builds.

The `test` job runs the type check inside the `run tests` step. The check also fails on code that Node cannot run: an `enum`, a `namespace` with runtime code, a parameter property, a type import without `import type`, or an import without the `.ts` ending.

| Script                       | Usage                                                                               | Purpose                                                                                                                                                                                                                   |
| ---------------------------- | ----------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `bumpVersion.ts`             | `node tooling/release/bumpVersion.ts <version> <patch\|minor\|major>`               | Calculate next semver from current version and bump type, exit 1 for an unknown bump or a version that is not `x.y.z` — used by `bump-release-version` action                                                             |
| `classifyCommits.ts`         | `printf '%s\n' "<subject>" \| node tooling/release/classifyCommits.ts`              | Read commit subjects from stdin, print `major`, `minor`, `patch` or `none` — used by `bump-release-version` action                                                                                                        |
| `setArtifactVersion.ts`      | `node tooling/release/setArtifactVersion.ts <manifest> <version>`                   | Write version to a manifest — shared by both prerelease and release actions                                                                                                                                               |
| `listArtifactManifests.ts`   | `node tooling/artifacts/listArtifactManifests.ts <artifact-dir>`                    | Print the manifests that exist in an artifact folder (`.claude-plugin/plugin.json`, `plugin.json`, `package.json`), one per line                                                                                          |
| `createPrereleaseVersion.ts` | `node tooling/release/createPrereleaseVersion.ts <base> <branch> <timestamp> <sha>` | Print `<base>-<branch>.<timestamp>.g<sha>`, with a `b` prefix on a branch of only digits                                                                                                                                  |
| `listArtifacts.ts`           | `node tooling/artifacts/listArtifacts.ts [root]`                                    | Print the artifacts as one line of JSON `[{"name","dir"}]`, from the packages of the root `workspaces` that are not private                                                                                               |
| `checkMarketplaceEntries.ts` | `node tooling/artifacts/checkMarketplaceEntries.ts [root]`                          | Print one line per mismatch between `marketplace.json` and the plugin folders, including a plugin name that differs from its artifact name, exit 1 if there is one — used by the `lint marketplace` step of `shared/test` |

---

## CI Pipeline

A push runs exactly one pipeline: `pipeline-on-production.yml` for `main`, `pipeline-on-stage.yml` for every other branch. Both run the same jobs, and a failing job skips every job after it:

```
install  →  test  →  release  (calls the release workflow)
                       ├─ production: release-observer → release
                       └─ stage:      prerelease-observer → bump-prerelease
```

What each job does:

| Job       | What it does                                                                                                                                                                                                   |
| --------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `install` | `shared/install-dependencies`: install once, save `node_modules` to the cache                                                                                                                                  |
| `test`    | `shared/test`: restore the cache, then the secret scan, Prettier, `actionlint` on the workflow files, the repo checks, the type check, the extension build check, then Vitest and the Claude Code plugin tests |
| `release` | Calls `release-on-production.yml` or `release-on-stage.yml`, which have no trigger of their own. Passes `secrets: inherit` and grants `contents: write`                                                        |

Jobs run on separate machines, so `node_modules` passes from `install` to `test` through the Actions cache. The release workflow runs only after `test` passes, and [Branch Protection](branch-protection.md) requires the `test` job before a PR can merge.

`pipeline-on-stage.yml` runs on every push to a branch other than `main`, whatever files changed, so every pull request has a `test` check. The `release` job inside it still publishes a prerelease only when an artifact folder changed.

Workflow files must sit directly in `.github/workflows/`, so the `release-` prefix groups the reusable ones.

---

## Workflows

| Workflow                            | Trigger                            | Steps                                                                                                                                                                                                    |
| ----------------------------------- | ---------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pipeline-on-production.yml`        | push to `main`                     | `install` → `test` → `release` (calls `release-on-production.yml`)                                                                                                                                       |
| `pipeline-on-stage.yml`             | push to `**`, excluding `main`     | `install` → `test` → `release` (calls `release-on-stage.yml`)                                                                                                                                            |
| `release-on-production.yml`         | called by `pipeline-on-production` | detect changed artifacts → generate app token → bump release versions → restore marketplace sources + one commit + npm publish, tag and release per artifact (single job). Runs are queued one at a time |
| `release-on-stage.yml`              | called by `pipeline-on-stage`      | detect changed artifacts → publish a prerelease per artifact                                                                                                                                             |
| `manual-npm-publish-on-failure.yml` | manual (`workflow_dispatch`)       | run after a failed npm publish: publish every artifact whose current version is not on npm                                                                                                               |

[npm Publishing](npm-publishing.md) explains how the release workflows publish to npm.

Both `release-on-*` workflows call `./.github/actions/repo-config` first for the Node version, then pass the changed artifacts to the shared actions.

When a job fails, see [CI Troubleshooting](ci-troubleshooting.md).
