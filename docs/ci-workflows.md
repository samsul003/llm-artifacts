# CI Workflows

## Table of Contents

- [Goal](#goal)
- [Structure](#structure)
- [Provider Config Action](#provider-config-action)
- [Actions](#actions)
- [Scripts](#scripts)
- [CI Pipeline](#ci-pipeline)
- [Running Checks Locally](#running-checks-locally)
- [Workflows](#workflows)
- [Branch Protection](#branch-protection)
- [Debugging](#debugging)

---

## Goal

Provider-agnostic, reusable CI actions for plugin versioning — each provider owns its config, shared logic is provider-independent. Every push first passes the checks (lint and tests), and only then do the versioning jobs run.

---

## Structure

```
.github/
  actions/
    claude-config/
      action.yml           ← claude-specific config (plugins-path, node-version)
    openai-config/         ← future
      action.yml
    shared/
      bump-prerelease-version/
        action.yml
      bump-release-version/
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
    pipeline-production.yml        ← push to main
    pipeline-stage.yml             ← push to any other branch
    provider-claude-production.yml ← reusable, called by pipeline-production
    provider-claude-stage.yml      ← reusable, called by pipeline-stage
    provider-openai-production.yml ← future
    provider-openai-stage.yml      ← future
lib/
  index.ts
  scripts/
    bump-release-version.ts
    bump-release-version.test.ts
    classify-commits.ts
    classify-commits.test.ts
    set-plugin-version.ts
    set-plugin-version.test.ts
  constants/
    index.ts
    conventional-commit.ts
    release.ts
    semver.ts
  types/
    index.ts
    release.ts
vitest.config.ts
```

---

## Provider Config Action

Each provider has a config action that outputs provider-specific values. Generic actions receive these as inputs — no hardcoded paths.

`claude-config/action.yml` outputs:

- `plugins-path` → `providers/claude/plugins`
- `node-version` → `26`

`openai-config/action.yml` (future) outputs:

- `plugins-path` → `providers/openai/plugins`
- `node-version` → `26`

Workflow usage:

```yaml
- name: config loader
  id: config-loader
  uses: ./.github/actions/claude-config

- uses: actions/setup-node@v7
  with:
    node-version: ${{ steps.config-loader.outputs.node-version }}
```

`shared/install-dependencies` and `shared/test` do not use a provider config. They run for every provider and take the Node version from `engines.node` in `package.json`.

---

## Actions

| Action                             | Inputs                                                                 | Outputs                        | Purpose                                                                                                                                                                                                                                       |
| ---------------------------------- | ---------------------------------------------------------------------- | ------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `claude-config`                    | —                                                                      | `plugins-path`, `node-version` | Claude-specific config                                                                                                                                                                                                                        |
| `shared/bump-prerelease-version`   | `plugin-names`, `plugins-path`, `branch`, `commit-sha`, `github-token` | —                              | Patch a workspace copy of `plugin.json`, create annotated tag, create GitHub prerelease with patched `plugin.json` as asset — without modifying the branch                                                                                    |
| `shared/bump-release-version`      | `plugins-json`, `plugins-path`                                         | `releases`                     | For each plugin, derive the semver bump from its commits and write the new version. A plugin with no `feat`, `fix` or breaking commit is skipped. `releases` maps plugin name to new version, `{}` if none                                    |
| `shared/generate-github-app-token` | `client-id`, `private-key`                                             | `token`                        | Create a short-lived installation token for the release GitHub App                                                                                                                                                                            |
| `shared/install-dependencies`      | —                                                                      | —                              | Set up Node from `package.json`, install dependencies and save `node_modules` to the Actions cache (key: hash of `package-lock.json`). Run `actions/checkout` first                                                                           |
| `shared/test`                      | —                                                                      | —                              | Restore `node_modules` from the cache (fails on a miss), then run `npm run lint:files`, install `actionlint` (pinned version), run `npm run lint:workflows`, `npm run lint:types` and `npm test`, in that order. Run `actions/checkout` first |
| `shared/release-version`           | `releases-json`, `plugins-path`, `github-token`                        | —                              | Restore marketplace sources to relative paths, make one release commit for all plugins, then tag and create a GitHub Release per plugin                                                                                                       |

---

## Scripts

Code that the workflows run lives in `lib/` at the repo root. Scripts are in `lib/scripts/`. Each exports its function and runs from the command line only when run directly, and has a `*.test.ts` file next to it. Shared constants (the commit type and version regexes, and the release types) are in `lib/constants/`, and shared types in `lib/types/`. Each folder has an `index.ts`, and scripts import from `../constants/index.ts` and `../types/index.ts`, because Node needs the full path. `lib/index.ts` is the entry point for code outside `lib/`: it exports the constants, the types and the three script functions. The unit tests import the functions from it, so a broken export fails a test. Scripts inside `lib/` do not import it, which would make an import loop.

Node runs the `.ts` files directly and removes the types, so it never reports a type error. `npm run lint:types` runs `tsc --noEmit` over `lib/**/*.ts` (tests included) and `vitest.config.ts`, and the `test` job runs it before Vitest. The check also fails on code that Node cannot run: an `enum`, a `namespace` with runtime code, a parameter property, a type import without `import type`, or an import without the `.ts` ending. The options are in `tsconfig.json`.

| Script                    | Usage                                                                      | Purpose                                                                                                                                                       |
| ------------------------- | -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `bump-release-version.ts` | `node lib/scripts/bump-release-version.ts <version> <patch\|minor\|major>` | Calculate next semver from current version and bump type, exit 1 for an unknown bump or a version that is not `x.y.z` — used by `bump-release-version` action |
| `classify-commits.ts`     | `printf '%s\n' "<subject>" \| node lib/scripts/classify-commits.ts`        | Read commit subjects from stdin, print `major`, `minor`, `patch` or `none` — used by `bump-release-version` action                                            |
| `set-plugin-version.ts`   | `node lib/scripts/set-plugin-version.ts <plugin.json> <version>`           | Write version to `plugin.json` — shared by both prerelease and release actions                                                                                |

---

## CI Pipeline

A push runs exactly one pipeline: `pipeline-production.yml` for `main`, `pipeline-stage.yml` for every other branch. Both run the same jobs, and a failing job skips every job after it:

```
install  →  test  →  claude  (calls the provider workflow)
                       ├─ production: release-observer → release
                       └─ stage:      prerelease-observer → bump-prerelease
```

| Job       | What it does                                                                                                                                                      |
| --------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `install` | `shared/install-dependencies`: install once, save `node_modules` to the cache                                                                                     |
| `test`    | `shared/test`: restore the cache, then Prettier, `actionlint` on the workflow files, the type check, then Vitest                                                  |
| `claude`  | Calls `provider-claude-production.yml` or `provider-claude-stage.yml`, which have no trigger of their own. Passes `secrets: inherit` and grants `contents: write` |

Jobs run on separate machines, so `node_modules` passes from `install` to `test` through the Actions cache. Adding a provider adds one job that calls its own reusable workflow. It does not add another `install` or `test`.

`pipeline-stage.yml` runs on every push to a branch other than `main`, whatever files changed, so every pull request has a `test` check. The `claude` job inside it still publishes a prerelease only when a plugin folder changed.

Workflow files must sit directly in `.github/workflows/`, so the `provider-<name>-` prefix groups them.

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

`actionlint` is not an npm package: install it with `brew install actionlint`. It does not check the composite actions.

Git hooks (husky):

| Hook         | Runs       | Stops the commit when                          |
| ------------ | ---------- | ---------------------------------------------- |
| `commit-msg` | commitlint | the message is not a valid conventional commit |

The `pre-commit` hook runs nothing, so no lint runs at commit time. Run the lint commands above before you push. The enforced check is the required `test` status check in CI. `git commit --no-verify` skips the `commit-msg` hook.

---

## Workflows

| Workflow                         | Trigger                         | Steps                                                                                                                                                                                   |
| -------------------------------- | ------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pipeline-production.yml`        | push to `main`                  | `install` → `test` → `claude` (calls `provider-claude-production.yml`)                                                                                                                  |
| `pipeline-stage.yml`             | push to `**`, excluding `main`  | `install` → `test` → `claude` (calls `provider-claude-stage.yml`)                                                                                                                       |
| `provider-claude-production.yml` | called by `pipeline-production` | detect changed plugins → generate app token → bump release versions → restore marketplace sources + one commit + tag and release per plugin (single job). Runs are queued one at a time |
| `provider-claude-stage.yml`      | called by `pipeline-stage`      | detect changed plugins → bump prerelease version per plugin                                                                                                                             |

Both provider workflows call `./.github/actions/claude-config` first to get provider config, then pass those outputs to the shared actions.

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

The steps run in order, and the first failing step stops the job, so the provider jobs are skipped:

- `restore node_modules` fails with a cache miss — the `install` job did not save the cache. Re-run the workflow from the `install` job.
- `lint files` lists the files Prettier would change — run `npm run repair:files` and commit the result.
- `lint workflows` prints the workflow file, line and rule — fix the workflow file, then run `npm run lint:workflows`.
- `run tests` prints the failing test and the expected and received values — run `npm test` locally.

---
