# Artifact Versioning

## Table of Contents

- [Goal](#goal)
- [Branch Naming Convention](#branch-naming-convention)
- [Prerelease Version Format](#prerelease-version-format)
- [Semver Bump Rules](#semver-bump-rules)
- [Semver Bump Examples](#semver-bump-examples)
- [Testing a Prerelease](#testing-a-prerelease)

---

## Goal

Independent semver per artifact, automated on commit and merge — no manual version management.

See `ci-workflows.md` for the CI implementation — workflows, actions, scripts, and branch protection.

---

## Branch Naming Convention

```bash
<issue-number>-<short-description>
<topic>-<short-description>
```

Use the first form when the change has an issue, and the second when it has none. `<topic>` is the area that changes, such as a command or a doc.

- Use only lowercase letters, digits and `-`.
- Do not add an artifact or commit type prefix.
- Do not use `/`. The name goes into the prerelease version and tag as it is.

Examples:

- `47-issue-templates` (issue #47)
- `artifact-versioning-branch-naming` (no issue)

CI does not read the name, except to put it in the prerelease version. Any branch except `main` fires `pipeline-on-stage`. The commit type, not the branch name, decides the release. See [Semver Bump Rules](#semver-bump-rules).

---

## Prerelease Version Format

On each feature branch push, CI computes this version for each changed artifact. It patches a copy of the artifact's manifests, publishes the copy to npm under the `canary` dist-tag, and publishes the first manifest as a GitHub prerelease asset — without modifying the branch:

```bash
<base-version>-<branch>.<timestamp>.g<short-sha>
```

Example:

```bash
0.1.0-review-code-output-folder.20261204T143022.ga3f9b2c
```

| Part                        | Source                               | Notes                                                                    |
| --------------------------- | ------------------------------------ | ------------------------------------------------------------------------ |
| `0.1.0`                     | current base version in the manifest | stripped of any existing prerelease suffix                               |
| `review-code-output-folder` | `github.ref_name`                    | used as-is. A branch of only digits gets a `b` prefix, such as `b007`    |
| `20261204T143022`           | timestamp at job run                 | `YYYYMMDDTHHmmss` UTC                                                    |
| `ga3f9b2c`                  | `g` + first 7 chars of `github.sha`  | traceable back to the exact commit. The `g` keeps a digit-only sha valid |

The `b` and `g` prefixes exist because semver rejects a numeric identifier with a leading zero, such as `007`.

The `canary` dist-tag moves to the newest prerelease of any branch. `npm install @llm-artifacts/helix` still installs the stable version. To test a branch with an npm install, use its exact version.

---

## Semver Bump Rules

On push to `main`, CI reads all conventional commit messages since the last release tag. The highest bump wins — commit order does not matter.

| Commit                                                         | Bump  | Example            |
| -------------------------------------------------------------- | ----- | ------------------ |
| `feat!:`, `fix!:`, `feat(scope)!:`, `fix(scope)!:`             | major | `0.1.0` → `1.0.0`  |
| `BREAKING CHANGE` anywhere in the message, on any type         | major | `0.1.0` → `1.0.0`  |
| `feat:`, `feat(scope):`                                        | minor | `0.1.0` → `0.2.0`  |
| `fix:`, `fix(scope):`                                          | patch | `0.1.0` → `0.1.1`  |
| `refactor:`, `test:`, `docs:`, `chore:`, and any of them + `!` | none  | no release created |

A plain `feat:` is always minor, never major. Only a breaking change bumps major: `!` on `feat` or `fix`, or `BREAKING CHANGE` in the message. `!` on any other type, such as `refactor!:`, does not release. The script applies no special rule for versions below `1.0.0`.

A squash merge uses the PR title as the commit message on `main`, so the PR title decides the release. A title with no type, such as `Update review command`, creates no release.

---

## Semver Bump Examples

| Commits since last tag | Result | Example            |
| ---------------------- | ------ | ------------------ |
| `fix:`, `fix:`         | patch  | `0.1.0` → `0.1.1`  |
| `refactor:`, `fix:`    | patch  | `0.1.0` → `0.1.1`  |
| `fix:`, `feat:`        | minor  | `0.1.0` → `0.2.0`  |
| `feat:`, `feat!:`      | major  | `0.1.0` → `1.0.0`  |
| `fix:`, `fix!:`        | major  | `0.1.0` → `1.0.0`  |
| `refactor!:`           | none   | no release created |
| `refactor:`, `chore:`  | none   | no release created |

---

## Testing a Prerelease

Claude Code tracks whichever ref the marketplace was added with. To test a feature branch, pin the marketplace to that branch. Each push to the branch produces a new commit SHA, which Claude Code uses as the installed version — no `plugin.json` version bump needed.

**1. Switch to a feature branch:**

```bash
claude plugin marketplace remove llm-artifacts
claude plugin marketplace add samsul003/llm-artifacts#<branch>
claude plugin install helix@llm-artifacts
```

**2. Pick up a new push on the same branch:**

```bash
claude plugin marketplace update llm-artifacts
claude plugin update helix@llm-artifacts
```

> If auto-update is enabled for `llm-artifacts` (off by default — toggle it under `/plugin` > Marketplaces), Claude Code refreshes the marketplace and updates installed plugins automatically at the start of each session.

**3. Return to the stable release:**

```bash
claude plugin marketplace remove llm-artifacts
claude plugin marketplace add samsul003/llm-artifacts
claude plugin install helix@llm-artifacts
```

> **Why remove and re-add to switch branches?**
> `marketplace update` always fetches from the ref the marketplace is currently pinned to. To point it at a different branch, remove it and re-add with the new ref. Once pinned, `marketplace update` is all you need for subsequent pushes.

> **Why not install directly from the prerelease GitHub Release asset?**
> Claude Code's marketplace installer reads `plugin.json` from the cloned repo, not from release assets.

> Update or install fails after switching branches? See [Tips and Gotchas](tips-and-gotchas.md).
