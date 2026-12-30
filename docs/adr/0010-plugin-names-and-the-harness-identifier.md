# 0010 — Plugin Names and the Harness Identifier

## Table of Contents

- [Status](#status)
- [Context](#context)
- [Decisions](#decisions)
- [Consequences](#consequences)

## Status

Accepted — builds on [0009](0009-extensions-folder-name.md), where "harness" keeps its meaning as the tool that hosts an extension. 0009 is unchanged and keeps its own status.

## Context

An extension is named `<harness>-<package>`, so the Claude Code status line was `claude-code-statusline`. `claude plugin validate` rejects a plugin name that starts with `claude-`, `anthropic-`, `anthropics-` or `cc-plugin-`, or that is `claude`, `anthropic`, `anthropics`, `claude-code` or `claude-mods`. Claude Code still installs and loads such a plugin, but the check fails on `main` and cannot run in CI.

The CI joins a marketplace entry to an artifact by name in `release-version/action.yml`, and the artifact name is the npm package name without the scope. So the plugin name, the marketplace entry name and the npm name must stay equal.

Rejected alternatives:

- **Keep `claude-code-statusline`** — rejected. The validator keeps failing.
- **Rename only the plugin and keep the npm name** — rejected. The CI match by name would skip the entry, and the CI must keep finding packages by name.
- **A plain name such as `statusline`** — rejected. Extensions carry their harness, and a plain name can collide with a plugin of the same name in another marketplace.
- **`claudecode` or `ccode`** — rejected. `claudecode` passes only because it has no separator and can be rejected by a later rule. `ccode` is not a term that anyone uses.
- **A suffix such as `statusline-cc`** — rejected. It reverses the convention for one harness.
- **Copy the reserved names into `lib/`** — rejected. The list belongs to Anthropic and would drift.

## Decisions

| #   | Decision                                                                                                                                     | Status   | Reason                                                       |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------- | -------- | ------------------------------------------------------------ |
| 1   | A plugin name is `<harness>-<package>`, where `<harness>` is the folder name, except Claude Code, which is written `cc`                      | Accepted | `claude-` and `claude-code` are reserved                     |
| 2   | The plugin name, the marketplace entry name and the npm name without the scope are equal                                                     | Accepted | The release flow joins them by name                          |
| 3   | `checkMarketplaceEntries.ts` compares the plugin name with the artifact name, and `shared/test` runs `npx claude plugin validate . --strict` | Accepted | The reserved list stays Anthropic's, and a mismatch fails CI |
| 4   | A renamed plugin gets a `renames` entry in `marketplace.json` that stays for good, and the old npm package is deprecated, not removed        | Accepted | Installed copies migrate, and old versions stay installable  |

## Consequences

- The Claude Code status line is `cc-statusline`, and its npm package is `@llm-artifacts/cc-statusline`.
- A name with no release tag gets its first release from the whole history, so the first release of `cc-statusline` is 0.3.0.
- An install of the old name fails with `not found in marketplace`. A user runs `claude plugin marketplace update llm-artifacts` and then `claude plugin install cc-statusline@llm-artifacts`.
- The old tags `claude-code-statusline/v*` and the old npm versions stay.
- The plugin name owns the saved state value `totals`, so the state owner in the source and the built bundle change with the name.
