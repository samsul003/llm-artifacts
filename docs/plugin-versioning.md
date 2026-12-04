# Plugin Versioning

## Table of Contents

- [Goal](#goal)
- [Branch Naming Convention](#branch-naming-convention)
- [Prerelease Version Format](#prerelease-version-format)
- [Semver Bump Rules](#semver-bump-rules)
- [Semver Bump Examples](#semver-bump-examples)
- [Testing a Prerelease](#testing-a-prerelease)

---

## Goal

Independent semver per plugin, automated on commit and merge — no manual version management.

See `ci-workflows.md` for the CI implementation — workflows, actions, scripts, and branch protection.

---

## Branch Naming Convention

```
<plugin>-<type>-<description>
```

`<type>` is a conventional commit type (`feat`, `fix`, `chore`, `refactor`, `docs`).

| Example | Plugin | Type |
|---|---|---|
| `helix-fix-output-format` | helix | fix |
| `helix-feat-diagram-cmd` | helix | feat |
| `orion-feat-new-cmd` | orion | feat |

The plugin prefix is not required by the CI trigger — any branch except `main` fires `version-prerelease`. The convention exists so branches are grouped by plugin in the git log and the prerelease version string is readable.

---

## Prerelease Version Format

On each feature branch push, CI computes this version, patches a workspace copy of `plugin.json`, and publishes it as a GitHub prerelease asset — without modifying the branch:

```
<base-version>-<sanitized-branch>.<timestamp>.<short-sha>
```

Example:

```
0.1.0-helix-fix-output-format.20261204T143022.a3f9b2c
```

| Part | Source | Notes |
|---|---|---|
| `0.1.0` | current base version in `plugin.json` | stripped of any existing prerelease suffix |
| `helix-fix-output-format` | `github.ref_name` | used as-is |
| `20261204T143022` | timestamp at job run | `YYYYMMDDTHHmmss` UTC |
| `a3f9b2c` | first 7 chars of `github.sha` | traceable back to the exact commit |

---

## Semver Bump Rules

On push to `main`, CI reads all conventional commit messages since the last release tag. The highest bump wins — commit order does not matter.

| Commit prefix | Bump | Example |
|---|---|---|
| `feat!:` or `BREAKING CHANGE:` | major | `0.1.0` → `1.0.0` |
| `feat:` | minor | `0.1.0` → `0.2.0` |
| `fix:` | patch | `0.1.0` → `0.1.1` |
| `refactor:`, `test:`, `docs:`, `chore:` | none | no release created |

---

## Semver Bump Examples

| Commits since last tag | Result | Example |
|---|---|---|
| `fix:`, `fix:` | patch | `0.1.0` → `0.1.1` |
| `refactor:`, `fix:` | patch | `0.1.0` → `0.1.1` |
| `fix:`, `feat:` | minor | `0.1.0` → `0.2.0` |
| `feat:`, `feat!:` | major | `0.1.0` → `1.0.0` |
| `refactor:`, `chore:` | none | no release created |

---

## Testing a Prerelease

After pushing to a feature branch, register the marketplace at that branch and install the plugin:

```bash
claude plugin marketplace add samsul003/llm-artifacts#helix/fix-output-format
claude plugin install helix@llm-artifacts
```

The installed version will carry the prerelease identifier — confirming exactly which commit is running.
