# 0006 — Artifact and Harness Directory Structure

## Table of Contents

- [Status](#status)
- [Context](#context)
- [Decisions](#decisions)
- [Consequences](#consequences)

## Status

Accepted — replaces the directory layout in [0002](0002-provider-directory-structure.md) (decisions #1 and #2) and the workflow file names in [0005](0005-ci-pipeline-and-script-tests.md). It also replaces the release matrix in [0003](0003-plugin-versioning-strategy.md) (decision 12), the prerelease install route in [0004](0004-prerelease-no-branch-commit.md) (decision 14) and the `test` steps in 0005 (decision 13). 0002, 0003, 0004 and 0005 are unchanged and keep their own status.

## Context

0002 put tooling at `providers/<name>/`, so each tool owned its own copy of every plugin. Helix has to work in Claude Code and Pi, and later in Codex, and its skills and templates are the same in all of them. A folder per tool means a copy per tool.

Rejected alternatives:

- **Neutral command files with a wrapper per tool** — rejected. Two files to keep in step.
- **A separate copy of the plugin per tool** — rejected. The copies drift.
- **Accepting Pi's `/skill:` prefix** — rejected. `/helix:review-code` must work the same in every tool.
- **One npm package that bundles all Pi extensions** — rejected. A user should install only what they use.

## Decisions

| #   | Decision                                                                                                                            | Status   | Reason                                                |
| --- | ----------------------------------------------------------------------------------------------------------------------------------- | -------- | ----------------------------------------------------- |
| 1   | One self-contained folder per artifact at `artifacts/<name>/`, shared by all tools, with one manifest per tool                      | Accepted | The skills and templates exist once                   |
| 2   | Tool-specific code lives in `harnesses/<tool>/<package>/`                                                                           | Accepted | Keeps tool code out of the artifact                   |
| 3   | Skills use the neutral `SKILL.md` format, with no tool-specific tools or paths                                                      | Accepted | The same file loads in Claude Code and Pi             |
| 4   | The marketplace entry uses the `npm` source `@llm-artifacts/<name>`                                                                 | Proposed | Needs the first npm publish before it can be switched |
| 5   | Each artifact folder is published to npm as `@llm-artifacts/<name>`                                                                 | Accepted | One version number for every tool                     |
| 6   | The Pi package `@llm-artifacts/pi-alias-skills` registers `/<package>:<skill>`                                                      | Accepted | `/helix:review-code` works in Pi                      |
| 7   | CI finds artifacts from the folders, tags `<name>/v<version>`, and names prereleases `<base>-<branch>.<timestamp>.g<sha>`           | Accepted | No list to keep, and a valid semver for every branch  |
| 8   | Prereleases publish to npm under the `canary` dist-tag                                                                              | Accepted | The tag never becomes `latest`                        |
| 9   | Publish with a token now, and move to trusted publishing before January 2027                                                        | Accepted | npm restricts tokens that bypass 2FA                  |
| 10  | The reusable workflows are named `release-on-production.yml` and `release-on-stage.yml`, and the shared config action `repo-config` | Accepted | Replaces the old tool-specific names                  |
| 11  | Harness packages are published as `@llm-artifacts/<harness>-<package>`                                                              | Accepted | The harness name is part of the npm name              |
| 12  | One release job makes one commit for all artifacts released by a push to `main`                                                     | Accepted | One release commit per merge                          |
| 13  | `test` also runs the secret scan and the type check                                                                                 | Accepted | Leaks and type errors stop a release                  |
| 14  | Prerelease builds install from npm `canary`, not from the GitHub release asset                                                      | Accepted | Claude Code reads the cloned repo, not assets         |

## Consequences

- A new tool adds a manifest to each artifact and, if it needs code, a folder under `harnesses/<tool>/`.
- Every artifact and harness package needs a `package.json` with `name`, `version` and `repository`.
- Publishing to npm (decision 5) makes every release final. A wrong publish needs a new version.
- Until decision 4 is done, Claude Code installs helix from the relative marketplace path.
- Codex support is not part of this decision.
