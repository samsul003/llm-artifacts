# 0005 — CI Pipeline and Script Tests

## Table of Contents

- [Status](#status)
- [Context](#context)
- [Decisions](#decisions)
- [Consequences](#consequences)

---

## Status

Accepted — supersedes the workflow filename consequence in [0002 — Provider Directory Structure](0002-provider-directory-structure.md)

## Context

The release and prerelease workflows run three scripts that decide which version ships and write it to `plugin.json`. The scripts had no unit tests, only shell assertions in a separate workflow that did not block a merge. The release and prerelease workflows started without running any check, so a broken script could reach a release.

Each provider has its own release and prerelease workflow. If each of them ran its own install and test, every push would run the same checks once per provider.

Alternatives considered:

1. **Install and test inside each provider workflow** — rejected. The same checks run once per provider on every push.
2. **`workflow_run` chaining** — rejected. The provider workflows would start from a finished run, with a different ref and context, which makes the checkout and the status check harder to follow.
3. **Keep the scripts and their tests in `.github/scripts`** — rejected. `.github/` holds GitHub configuration. The scripts are program code with their own tests, so they sit with the other source code.
4. **Put workflows in provider subfolders** — not possible. GitHub only reads workflow files, including reusable ones, directly in `.github/workflows/`.

## Decisions

| #   | Decision                                                                                                                                                                                                 | Status   | Reason                                                                                                                                              |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | `install` and `test` run once per push, in `pipeline-production.yml` (push to `main`) and `pipeline-stage.yml` (other branches). A failing job skips every job after it                                  | Accepted | One run of the checks per push, however many providers exist                                                                                        |
| 2   | Provider workflows are reusable workflows (`on: workflow_call`) that a pipeline calls after `test`, named `provider-<name>-production.yml` and `provider-<name>-stage.yml`                               | Accepted | A new provider adds one job to each pipeline, not another install and test. The prefix groups the files, because workflows cannot sit in subfolders |
| 3   | The scripts move from `.github/scripts` to `lib/scripts/`, with shared constants and types in `lib/constants/` and `lib/types/`. They export their logic as functions and have Vitest tests next to them | Accepted | The scripts decide what ships, so they get unit tests and smoke tests that run them the way the workflows do                                        |
| 4   | `test` runs Prettier, `actionlint` on the workflow files and Vitest, in that order, and is a required status check on `main`                                                                             | Accepted | A lint failure stops the job before the tests, and a failing check blocks the merge                                                                 |

## Consequences

- A push runs `install`, then `test`, then the provider jobs. Nothing is published unless the checks pass
- `node_modules` passes from `install` to `test` through the Actions cache, keyed on `package-lock.json`, because jobs share no files
- Workflows are named `pipeline-<production|stage>.yml` and `provider-<name>-<production|stage>.yml`, replacing the `<provider>-version-*` names from 0002
- `bump-release-version` exits 1 for an unknown bump or a version that is not `x.y.z`, instead of printing a patch bump or `NaN`
- A new provider adds `providers/<name>/`, two `provider-<name>-*` workflows, and one job in each pipeline
