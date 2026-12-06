# 0004 — Prerelease Without Branch Commit

## Table of Contents

- [Status](#status)
- [Context](#context)
- [Decisions](#decisions)
- [Consequences](#consequences)

---

## Status

Accepted — supersedes prerelease consequence in [0003 — Plugin Versioning Strategy](0003-plugin-versioning-strategy.md)

## Context

The original prerelease approach (ADR 0003) wrote the prerelease version to `plugin.json` and committed it back to the feature branch on every push. This caused git divergence — the remote branch advanced past the developer's local branch on every CI run, requiring `git pull --rebase` before every subsequent push. This friction exists on every feature branch for every plugin.

Three alternatives were evaluated:

1. **Git tag only** — rejected because Claude Code's plugin installer reads `version` from `plugin.json` at install time and `claude plugin tag` validates that `plugin.json` and the tag agree. A stale `plugin.json` causes version mismatches.
2. **GitHub Release with prerelease flag + patched asset** — accepted. No branch commit, no divergence. Consumers install from the release asset which carries the correct version.
3. **Workflow artifact** — rejected. Requires authenticated API access, expires after 90 days, no stable URL. Not viable for external consumers.

## Decisions

| #   | Decision                                                                   | Status   | Reason                                                                                                         |
| --- | -------------------------------------------------------------------------- | -------- | -------------------------------------------------------------------------------------------------------------- |
| 1   | Patch a workspace copy of `plugin.json` and attach as GitHub Release asset | Accepted | No branch commit, no divergence — consumers install from the asset which has the correct version               |
| 2   | Commit patched `plugin.json` back to the feature branch                    | Rejected | Causes git divergence on every push — developer must `git pull --rebase` before every subsequent push          |
| 3   | Git tag only, no file changes                                              | Rejected | Claude Code installer reads `version` from `plugin.json`; stale file causes version mismatches at install time |
| 4   | Workflow artifact                                                          | Rejected | Requires authenticated API, expires after 90 days, no stable URL — not viable for external consumers           |

## Consequences

- Prerelease version is published as a GitHub Release marked `--prerelease --latest=false` with the patched `plugin.json` attached as an asset
- `plugin.json` in the repo stays at the developer's last manually set version — only the release asset carries the prerelease version
- Previous prerelease release + tag for the same branch is deleted on each push — only the latest prerelease per branch is kept
- On merge to `main`, the release workflow writes the final semver to `plugin.json` and commits it back to `main` — this is acceptable since no one pushes directly to `main`
