# 0002 — Provider Directory Structure

## Table of Contents

- [Status](#status)
- [Context](#context)
- [Decisions](#decisions)
- [Consequences](#consequences)

---

## Status

Accepted — supersedes decision #4 in [0001 — Repo Structure and Distribution](0001-repo-structure-and-distribution.md)

## Context

The original structure placed provider directories at the repo root (`claude/`, `openai/`). As the repo grows to host workflows, CI tooling, and shared config alongside provider-specific tooling, a flat root becomes ambiguous — it is unclear what belongs to a provider and what belongs to the repo itself.

## Decisions

| #   | Decision                                                 | Status   | Reason                                                                                                               |
| --- | -------------------------------------------------------- | -------- | -------------------------------------------------------------------------------------------------------------------- |
| 1   | Nest provider directories under `providers/`             | Accepted | Makes the boundary between repo infrastructure and provider tooling explicit; scales cleanly as providers are added  |
| 2   | Keep provider directories at root (`claude/`, `openai/`) | Rejected | Root becomes cluttered with infrastructure files (`.github/`, `docs/`, `package.json`) mixed alongside provider dirs |

## Consequences

- Provider tooling lives at `providers/<name>/` (e.g. `providers/claude/plugins/helix/`)
- `marketplace.json` source paths updated to reflect the new location
- GitHub Actions workflows scoped per provider using a `<provider>-` filename prefix (e.g. `claude-version-release.yml`)
- Adding a new provider means creating `providers/<name>/` — no root-level changes needed
