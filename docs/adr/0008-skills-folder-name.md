# 0008 — Skills Folder Name

## Table of Contents

- [Status](#status)
- [Context](#context)
- [Decisions](#decisions)
- [Consequences](#consequences)

## Status

Accepted — replaces decision 1 of [0006](0006-artifact-and-harness-directory-structure.md). 0006 is unchanged and keeps its own status.

## Context

0006 decision 1 put each artifact at `artifacts/<name>/`. The only entry is `helix`, and the folder holds skills and their templates. The word "artifact" also names any released package in CI, harness packages included, so the folder name does not tell a reader what the folder holds.

Rejected alternatives:

- **Keep `artifacts/`** — rejected. The name matches the CI term, not the content.
- **Rename "artifact" everywhere, in CI, tags and docs** — rejected. Tags such as `helix/v0.3.2`, npm names and plugin names would change for no gain.

## Decisions

| #   | Decision                                                                                | Status   | Reason                              |
| --- | --------------------------------------------------------------------------------------- | -------- | ----------------------------------- |
| 1   | The folder is `skills/`, and each entry is at `skills/<name>/`                          | Accepted | The name says what the folder holds |
| 2   | "Artifact" keeps its meaning in CI: a released package with the tag `<name>/v<version>` | Accepted | Harness packages are artifacts too  |
| 3   | The constant `ARTIFACTS_DIR` is renamed `SKILLS_DIR`                                    | Accepted | The constant names the folder       |

## Consequences

- `.claude-plugin/marketplace.json` uses `"source": "./skills/helix"`.
- Tags, npm names and plugin names do not change, so installed copies keep working.
- A user who pinned the marketplace to an old ref keeps the old path until they update.
- A path that still says `artifacts/` breaks the detect job in the release flow.
