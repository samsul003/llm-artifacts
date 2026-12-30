# 0009 — Extensions Folder Name

## Table of Contents

- [Status](#status)
- [Context](#context)
- [Decisions](#decisions)
- [Consequences](#consequences)

## Status

Accepted — replaces decision 2 of [0006](0006-artifact-and-harness-directory-structure.md) and decision 2 of [0007](0007-harness-build-type-checks-and-code-layout.md). 0006 and 0007 are unchanged and keep their own status.

## Context

0006 decision 2 put tool-specific code at `harnesses/<tool>/<package>/`. The folder holds npm packages that run inside a tool: a status line for Claude Code and a status line and a skill alias command for Pi. The name follows the tool the code runs in, not what the folder holds. In testing, "harness" also means test scaffolding, and this repo has Vitest and CI scripts. Pi calls these packages extensions, and Claude Code calls them plugins.

Rejected alternatives:

- **Keep `harnesses/`** — rejected. The name says which tool hosts the code, not what the packages are, and it can be read as test helpers.
- **`plugins/`** — rejected. `skills/helix` is also a plugin in this repo, and `marketplace.json` lists both, so the name would not tell them apart.
- **`adapters/`, `integrations/`, `addons/`** — rejected. None is the word a host uses, and `adapters/` fits `statusline` better than `alias-skills`.
- **Rename "harness" everywhere** — rejected. "Harness" is still the right word for the tool itself (Claude Code, Pi), and the naming table keeps `<harness>`.

## Decisions

| #   | Decision                                                                                                                           | Status   | Reason                                                |
| --- | ---------------------------------------------------------------------------------------------------------------------------------- | -------- | ----------------------------------------------------- |
| 1   | The folder is `extensions/`, and each package is at `extensions/<tool>/<package>/`                                                 | Accepted | Pi's own word, and it does not collide with `plugins` |
| 2   | "Harness" keeps its meaning: the tool that hosts an extension, such as Claude Code or Pi                                           | Accepted | The word is still correct for the tool                |
| 3   | `npm run build:extensions` replaces `npm run build:harnesses`, and CI runs `git diff --exit-code -- extensions`                    | Accepted | The script and the check name the folder they work on |
| 4   | The constant `HARNESSES_DIR` is renamed `EXTENSIONS_DIR`, and `FORBIDDEN_HARNESS_IMPORTS` is renamed `FORBIDDEN_EXTENSION_IMPORTS` | Accepted | Both name the folder, not the tool                    |

## Consequences

- `.claude-plugin/marketplace.json` uses `"source": "./extensions/claude-code/statusline"`.
- The npm names, the tags and the plugin names do not change, so installed copies keep working.
- The `repository.directory` field of each package changes, and reaches npm with the next publish of that package.
- The detect job in the release flow diffs each package folder against its last release tag, so the moved packages show as changed once.
- A user who pinned the marketplace to an old ref keeps the old path until they update.
- A path that still says `harnesses/` breaks the type check, the build check or the detect job.
