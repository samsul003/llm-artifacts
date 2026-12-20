# CI Workflows

## Table of Contents

- [Goal](#goal)
- [Structure](#structure)
- [Config Action](#config-action)
- [Actions](#actions)
- [Scripts](#scripts)
- [CI Pipeline](#ci-pipeline)
- [npm Publishing](#npm-publishing)
- [Running Checks Locally](#running-checks-locally)
- [Workflows](#workflows)
- [Branch Protection](#branch-protection)
- [Debugging](#debugging)

---

## Goal

Reusable CI actions for artifact versioning and npm publishing — one Node config per tool, and shared logic that does not depend on the tool. Every push first passes the checks (lint and tests), and only then do the versioning jobs run.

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
lib/
  index.ts
  scripts/
    bump-release-version.ts
    classify-commits.ts
    create-prerelease-version.ts
    list-artifact-manifests.ts
    list-artifacts.ts
    set-artifact-version.ts
    (each script has a *.test.ts next to it)
  constants/
    index.ts
    artifact.ts
    conventional-commit.ts
    prerelease.ts
    release.ts
    semver.ts
  types/
    index.ts
    artifact.ts
    prerelease.ts
    release.ts
vitest.config.ts   ← also runs harnesses/**/*.test.ts
```

---

## Config Action

`repo-config/action.yml` outputs `node-version` → `26`. The release workflows use it to set up Node. Artifacts are found from the folders (`artifacts/*/` and `harnesses/*/*/`), so the config holds no path.

Workflow usage:

```yaml
- name: config loader
  id: config-loader
  uses: ./.github/actions/repo-config

- uses: actions/setup-node@v7
  with:
    node-version: ${{ steps.config-loader.outputs.node-version }}
```

`shared/install-dependencies` and `shared/test` do not use `repo-config`. They take the Node version from `engines.node` in `package.json`.

---

## Actions

| Action                             | Inputs                                                                | Outputs        | Purpose                                                                                                                                                                                                                                                                                                                                                    |
| ---------------------------------- | --------------------------------------------------------------------- | -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `repo-config`                      | —                                                                     | `node-version` | Node version for the release jobs                                                                                                                                                                                                                                                                                                                          |
| `shared/detect-changed-artifacts`  | —                                                                     | `artifacts`    | List the artifacts whose folder changed since their own last tag `<name>/v*`, as JSON `{ name, dir }` items. Needs `fetch-depth: 0` and Node                                                                                                                                                                                                               |
| `shared/bump-prerelease-version`   | `artifacts-json`, `branch`, `commit-sha`, `github-token`, `npm-token` | —              | Build the prerelease version, publish a patched copy to npm under `canary`, create an annotated tag and a GitHub prerelease with the patched manifest as asset — without modifying the branch                                                                                                                                                              |
| `shared/bump-release-version`      | `artifacts-json`                                                      | `releases`     | For each artifact, derive the semver bump from its commits and write the new version to every manifest. An artifact with no `feat`, `fix` or breaking commit is skipped. `releases` maps artifact name to new version, `{}` if none                                                                                                                        |
| `shared/generate-github-app-token` | `client-id`, `private-key`                                            | `token`        | Create a short-lived installation token for the release GitHub App                                                                                                                                                                                                                                                                                         |
| `shared/install-dependencies`      | —                                                                     | —              | Set up Node from `package.json`, install dependencies and save `node_modules` to the Actions cache (key: hash of `package-lock.json`). Run `actions/checkout` first                                                                                                                                                                                        |
| `shared/test`                      | —                                                                     | —              | Restore `node_modules` from the cache (fails on a miss), scan the full git history for secrets with Betterleaks (`go install`, pinned version), then run `npm run lint:files`, install `actionlint` (pinned version), run `npm run lint:workflows`, `npm run lint:types` and `npm test`, in that order. Run `actions/checkout` with `fetch-depth: 0` first |
| `shared/release-version`           | `releases-json`, `artifacts-json`, `github-token`, `npm-token`        | —              | Restore marketplace sources to relative paths, make one release commit for all artifacts, then publish each to npm (skipping a version already there), tag it and create a GitHub Release                                                                                                                                                                  |

---

## Scripts

Code that the workflows run lives in `lib/` at the repo root. Scripts are in `lib/scripts/`. Each exports its function and runs from the command line only when run directly, and has a `*.test.ts` file next to it. Shared constants (the commit type and version regexes, and the release types) are in `lib/constants/`, and shared types in `lib/types/`. Each folder has an `index.ts`, and scripts import from `../constants/index.ts` and `../types/index.ts`, because Node needs the full path. `lib/index.ts` is the entry point for code outside `lib/`: it exports the constants, the types and the script functions. The unit tests import the functions from it, so a broken export fails a test. Scripts inside `lib/` do not import it, which would make an import loop.

Node runs the `.ts` files directly and removes the types, so it never reports a type error. `npm run lint:types` runs `tsc --noEmit` over `lib/**/*.ts` (tests included) and `vitest.config.ts`, and the `test` job runs it before Vitest. The check also fails on code that Node cannot run: an `enum`, a `namespace` with runtime code, a parameter property, a type import without `import type`, or an import without the `.ts` ending. The options are in `tsconfig.json`.

| Script                         | Usage                                                                             | Purpose                                                                                                                                                       |
| ------------------------------ | --------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `bump-release-version.ts`      | `node lib/scripts/bump-release-version.ts <version> <patch\|minor\|major>`        | Calculate next semver from current version and bump type, exit 1 for an unknown bump or a version that is not `x.y.z` — used by `bump-release-version` action |
| `classify-commits.ts`          | `printf '%s\n' "<subject>" \| node lib/scripts/classify-commits.ts`               | Read commit subjects from stdin, print `major`, `minor`, `patch` or `none` — used by `bump-release-version` action                                            |
| `set-artifact-version.ts`      | `node lib/scripts/set-artifact-version.ts <manifest> <version>`                   | Write version to a manifest — shared by both prerelease and release actions                                                                                   |
| `list-artifact-manifests.ts`   | `node lib/scripts/list-artifact-manifests.ts <artifact-dir>`                      | Print the manifests that exist in an artifact folder (`.claude-plugin/plugin.json`, `plugin.json`, `package.json`), one per line                              |
| `create-prerelease-version.ts` | `node lib/scripts/create-prerelease-version.ts <base> <branch> <timestamp> <sha>` | Print `<base>-<branch>.<timestamp>.g<sha>`, with a `b` prefix on a branch of only digits                                                                      |
| `list-artifacts.ts`            | `node lib/scripts/list-artifacts.ts [root]`                                       | Print the artifacts as one line of JSON `[{"name","dir"}]`: folders in `artifacts/` and packages in `harnesses/<tool>/<package>/`                             |

---

## CI Pipeline

A push runs exactly one pipeline: `pipeline-on-production.yml` for `main`, `pipeline-on-stage.yml` for every other branch. Both run the same jobs, and a failing job skips every job after it:

```
install  →  test  →  release  (calls the release workflow)
                       ├─ production: release-observer → release
                       └─ stage:      prerelease-observer → bump-prerelease
```

| Job       | What it does                                                                                                                                            |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `install` | `shared/install-dependencies`: install once, save `node_modules` to the cache                                                                           |
| `test`    | `shared/test`: restore the cache, then the secret scan, Prettier, `actionlint` on the workflow files, the type check, then Vitest                       |
| `release` | Calls `release-on-production.yml` or `release-on-stage.yml`, which have no trigger of their own. Passes `secrets: inherit` and grants `contents: write` |

Jobs run on separate machines, so `node_modules` passes from `install` to `test` through the Actions cache. Adding a tool adds one job that calls its own reusable workflow. It does not add another `install` or `test`.

`pipeline-on-stage.yml` runs on every push to a branch other than `main`, whatever files changed, so every pull request has a `test` check. The `release` job inside it still publishes a prerelease only when an artifact folder changed.

Workflow files must sit directly in `.github/workflows/`, so the `release-` prefix groups the reusable ones.

---

## npm Publishing

Release and prerelease jobs publish with `npm publish` and the repository secret `LLM_ARTIFACTS_NPM_TOKEN`, a granular npm token with Bypass 2FA and the `@llm-artifacts` scope. The actions skip a version that is already on npm, so a rerun does not fail. A prerelease is published under the `canary` dist-tag, never `latest`.

A failed publish does not rerun on its own, because `pipeline-on-production.yml` skips a push whose commit message starts with `chore(release):`. Run `manual-npm-publish-on-failure.yml` by hand: it publishes every artifact whose current version is not on npm.

npm is restricting tokens that bypass 2FA, with direct publishing targeted for January 2027, so publishing moves to npm trusted publishing before then.

---

## Running Checks Locally

Node 26, from the repo root.

| Command                  | What it does                                                  | Runs automatically in    |
| ------------------------ | ------------------------------------------------------------- | ------------------------ |
| `npm install`            | Installs the dependencies and the git hooks                   | CI job `install`         |
| `npm run lint:files`     | Checks the formatting of every file with Prettier             | CI step `lint files`     |
| `npm run repair:files`   | Fixes what `lint:files` reports                               | never                    |
| `npm run lint:workflows` | Checks the files in `.github/workflows/` with `actionlint`    | CI step `lint workflows` |
| `npm run lint:types`     | Type-checks `lib/` and `vitest.config.ts` with `tsc --noEmit` | CI step `lint types`     |
| `npm test`               | Runs the Vitest tests                                         | CI step `run tests`      |

`actionlint` and `betterleaks` are not npm packages: install them with `brew install actionlint betterleaks`. `actionlint` does not check the composite actions.

Git hooks (husky):

| Hook         | Runs                                              | Stops the commit when                                                  |
| ------------ | ------------------------------------------------- | ---------------------------------------------------------------------- |
| `commit-msg` | commitlint                                        | the message is not a valid conventional commit                         |
| `pre-commit` | `betterleaks stdin --git-diff` on the staged diff | the staged changes contain a secret, or `betterleaks` is not installed |

The `pre-commit` hook runs only the secret scan, so no lint runs at commit time. Run the lint commands above before you push. The enforced check is the required `test` status check in CI, which also scans the full history for secrets. `git commit --no-verify` skips both hooks, so the CI scan is the check that cannot be skipped.

---

## Workflows

| Workflow                            | Trigger                            | Steps                                                                                                                                                                                                    |
| ----------------------------------- | ---------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pipeline-on-production.yml`        | push to `main`                     | `install` → `test` → `release` (calls `release-on-production.yml`)                                                                                                                                       |
| `pipeline-on-stage.yml`             | push to `**`, excluding `main`     | `install` → `test` → `release` (calls `release-on-stage.yml`)                                                                                                                                            |
| `release-on-production.yml`         | called by `pipeline-on-production` | detect changed artifacts → generate app token → bump release versions → restore marketplace sources + one commit + npm publish, tag and release per artifact (single job). Runs are queued one at a time |
| `release-on-stage.yml`              | called by `pipeline-on-stage`      | detect changed artifacts → publish a prerelease per artifact                                                                                                                                             |
| `manual-npm-publish-on-failure.yml` | manual (`workflow_dispatch`)       | run after a failed npm publish: publish every artifact whose current version is not on npm                                                                                                               |

Both `release-on-*` workflows call `./.github/actions/repo-config` first for the Node version, then pass the changed artifacts to the shared actions.

---

## Branch Protection

Configured as a Ruleset in GitHub repo settings → Rulesets → `llm-artifacts-protect-main`. Rulesets support a bypass list, which is required for the release workflow to push directly to `main`.

| Rule                            | Setting                                                                                                                   |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| Require PR before merge         | Enable — 0 approving reviews (solo repo; bump to 1 when adding collaborators)                                             |
| Require conversation resolution | Enable — all review comments on a PR must be resolved before merge                                                        |
| Require status checks to pass   | Enable — the `test` job (from GitHub Actions) must pass before a PR can merge. "Require branches to be up to date" is off |
| Restrict deletions              | Enable — prevents branch deletion                                                                                         |
| Block force pushes              | Enable — prevents force pushes                                                                                            |

Bypass list:

- **Repository admin** — allows admins to merge PRs
- **Repo owner** — allows the owner to push to `main`
- **The release GitHub App** — allows the release workflow to push the release commit and tags directly to `main`

The bypass list also lets the owner and admins merge a PR whose `test` check failed. The check is enforced for everyone else.

Do not add a separate classic branch protection rule for `main`. It is enforced on top of the ruleset and ignores the ruleset bypass list, which blocks the release push.

> Do not enable **Restrict updates** on personal repos — GitHub does not honour role-based bypasses for that rule on personal accounts, which blocks PR merges even for the repo owner.

---

## Debugging

**Diagnosing shell step failures**

When a `run` step exits with a non-zero code and the logs don't show which command failed, add `set -x` at the top of the block. This traces every command and its arguments to stdout before executing it — the last traced line before the exit is the failing command.

```bash
run: |
  set -x
  # ... rest of script
```

Remove `set -x` once the issue is resolved — it leaks environment variable values into logs.

**Diagnosing a rejected push in the release job**

The error code in the push output tells which rule blocked it:

- `GH013` — a ruleset blocked the push. Check that the release GitHub App is in the `llm-artifacts-protect-main` bypass list with mode "Always".
- `GH006` — a classic branch protection rule blocked the push. See [Branch Protection](#branch-protection).

If neither code appears, check that the `generate app token` step succeeded and that the App is installed on this repo.

**Diagnosing a failed `test` job**

The steps run in order, and the first failing step stops the job, so the jobs after it are skipped:

- `restore node_modules` fails with a cache miss — the `install` job did not save the cache. Re-run the workflow from the `install` job.
- `lint files` lists the files Prettier would change — run `npm run repair:files` and commit the result.
- `lint workflows` prints the workflow file, line and rule — fix the workflow file, then run `npm run lint:workflows`.
- `run tests` prints the failing test and the expected and received values — run `npm test` locally.

---
