# 0003 — Plugin Versioning Strategy

## Table of Contents

- [Status](#status)
- [Context](#context)
- [Decisions](#decisions)
- [Consequences](#consequences)

---

## Status

Accepted

## Context

Plugins need a versioning strategy that allows consumers to pin to a stable release, test work-in-progress changes before they ship, and have releases created automatically without manual version management. Each plugin in the repo versions independently — a change to `helix` should not force a version bump on `orion`.

## Decisions

| #   | Decision                                                | Status   | Reason                                                                                                                                          |
| --- | ------------------------------------------------------- | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Independent semver per plugin                           | Accepted | Plugins are unrelated — coupling their versions would force unnecessary bumps and obscure what actually changed                                 |
| 2   | Shared versioning across all plugins                    | Rejected | A change to one plugin forces a version bump on all others; consumers cannot tell what changed                                                  |
| 3   | Prerelease version on every branch push                 | Accepted | Consumers can install and test any in-progress commit before it merges; prerelease identifier encodes branch + timestamp + sha for traceability |
| 4   | Manual prerelease tagging                               | Rejected | Requires discipline to remember; easy to forget or tag the wrong commit                                                                         |
| 5   | Semver bump derived from conventional commits           | Accepted | Bump type is encoded in commit messages — no separate version file or manual decision needed                                                    |
| 6   | Manual semver bump on merge                             | Rejected | Error-prone; requires the author to decide the bump type correctly every time                                                                   |
| 7   | Diff against last release tag to detect changed plugins | Accepted | Accurate across squash merges — captures all changes since the last published version regardless of commit count                                |
| 8   | Diff against `HEAD~1` to detect changed plugins         | Rejected | Breaks on squash merges — a squashed commit appears as one diff entry and misses changes that span multiple original commits                    |
| 9   | GitHub Release per plugin version                       | Accepted | Consumers can browse release history per plugin; Claude Code marketplace can reference a specific release tag                                   |

## Consequences

- Prerelease version format: `<base>-<sanitized-branch>.<timestamp>.<short-sha>` — written to `plugin.json` on every branch push
- Release version format: standard semver — written to `plugin.json` on merge to `main`, tagged `<plugin>/v<version>`
- Conventional commits enforced via commitlint + husky — `fix:`, `feat:`, `feat!:` / `BREAKING CHANGE:` are the only bump-triggering prefixes
- `refactor:`, `test:`, `docs:`, `chore:` produce no release
- Multiple plugins changed in one merge each get an independent release job via matrix
