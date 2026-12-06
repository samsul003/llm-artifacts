# CI Workflows

## Table of Contents

- [Goal](#goal)
- [Structure](#structure)
- [Provider Config Action](#provider-config-action)
- [Actions](#actions)
- [Scripts](#scripts)
- [Dry-Run: Local](#dry-run-local)
- [Dry-Run: CI](#dry-run-ci)
- [Workflows](#workflows)
- [Branch Protection](#branch-protection)
- [Debugging](#debugging)

---

## Goal

Provider-agnostic, reusable CI actions for plugin versioning — each provider owns its config, shared logic is provider-independent.

---

## Structure

```
.github/
  actions/
    claude-config/
      action.yml           ← claude-specific config (plugins-path, node-version)
    openai-config/         ← future
      action.yml
    shared/
      bump-prerelease-version/
        action.yml
      bump-release-version/
        action.yml
      generate-github-app-token/
        action.yml
      release-version/
        action.yml
  scripts/
    bump-release-version.ts
    classify-commits.ts
    set-plugin-version.ts
  workflows/
    scripts-dry-run.yml
    claude-version-prerelease.yml
    claude-version-release.yml
    openai-version-prerelease.yml  ← future
    openai-version-release.yml     ← future
```

---

## Provider Config Action

Each provider has a config action that outputs provider-specific values. Generic actions receive these as inputs — no hardcoded paths.

`claude-config/action.yml` outputs:

- `plugins-path` → `providers/claude/plugins`
- `node-version` → `26`

`openai-config/action.yml` (future) outputs:

- `plugins-path` → `providers/openai/plugins`
- `node-version` → `26`

Workflow usage:

```yaml
- name: config loader
  id: config-loader
  uses: ./.github/actions/claude-config

- uses: actions/setup-node@v7
  with:
    node-version: ${{ steps.config-loader.outputs.node-version }}
```

---

## Actions

| Action                           | Inputs                                                   | Outputs                        | Purpose                                                                                                 |
| -------------------------------- | -------------------------------------------------------- | ------------------------------ | ------------------------------------------------------------------------------------------------------- |
| `claude-config`                  | —                                                        | `plugins-path`, `node-version` | Claude-specific config                                                                                  |
| `shared/bump-prerelease-version` | `plugin-names`, `plugins-path`, `branch`, `commit-sha`, `github-token` | — | Patch a workspace copy of `plugin.json`, create annotated tag, create GitHub prerelease with patched `plugin.json` as asset — without modifying the branch |
| `shared/bump-release-version`    | `plugins-json`, `plugins-path`                           | `releases`                     | For each plugin, derive the semver bump from its commits and write the new version. A plugin with no `feat`, `fix` or breaking commit is skipped. `releases` maps plugin name to new version, `{}` if none |
| `shared/generate-github-app-token` | `client-id`, `private-key`                             | `token`                        | Create a short-lived installation token for the release GitHub App                                      |
| `shared/release-version`         | `releases-json`, `plugins-path`, `github-token`          | —                              | Restore marketplace sources to relative paths, make one release commit for all plugins, then tag and create a GitHub Release per plugin |

---

## Scripts

| Script                    | Usage                                                                                     | Purpose                                                                                          |
| ------------------------- | ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `bump-release-version.ts` | `node --experimental-strip-types bump-release-version.ts <version> <patch\|minor\|major>` | Calculate next semver from current version and bump type — used by `bump-release-version` action |
| `classify-commits.ts`     | `printf '%s\n' "<subject>" \| node --experimental-strip-types classify-commits.ts`        | Read commit subjects from stdin, print `major`, `minor`, `patch` or `none` — used by `bump-release-version` action |
| `set-plugin-version.ts`   | `node --experimental-strip-types set-plugin-version.ts <plugin.json> <version>`           | Write version to `plugin.json` — shared by both prerelease and release actions                   |

---

## Dry-Run: Local

Run these on Node 26 (`nvm use 26`) from the repo root. Each command asserts the output — exits non-zero and prints a failure message if the result is wrong.

```bash
assert() { [ "$1" = "$2" ] || { echo "FAIL: expected $2, got $1"; exit 1; } }

assert "$(node --experimental-strip-types .github/scripts/bump-release-version.ts 0.1.0 patch)" "0.1.1"
assert "$(node --experimental-strip-types .github/scripts/bump-release-version.ts 0.1.0 minor)" "0.2.0"
assert "$(node --experimental-strip-types .github/scripts/bump-release-version.ts 0.1.0 major)" "1.0.0"

classify() { printf '%s\n' "$@" | node --experimental-strip-types .github/scripts/classify-commits.ts; }
assert "$(classify 'fix: a')" "patch"
assert "$(classify 'feat: a')" "minor"
assert "$(classify 'feat!: a')" "major"
assert "$(classify 'docs: a' 'chore: b')" "none"
assert "$(classify 'docs: a' 'fix: b')" "patch"
assert "$(classify 'Debug ci version release (#21)')" "none"

PLUGIN_JSON=$(find providers -name "plugin.json" | head -1)
cp "$PLUGIN_JSON" /tmp/plugin-test.json
node --experimental-strip-types .github/scripts/set-plugin-version.ts /tmp/plugin-test.json 0.2.0
VERSION=$(jq -r '.version' /tmp/plugin-test.json)
[ "$VERSION" = "0.2.0" ] || { echo "FAIL: expected 0.2.0, got $VERSION"; exit 1; }

echo "All assertions passed"
```

---

## Dry-Run: CI

`scripts-dry-run.yml` runs on every PR to `main` and every push to `main`. It uses `claude-config` only for `node-version` — no plugin detection or path resolution needed.

`find providers -name "plugin.json" | head -1` picks any available `plugin.json` — works regardless of which plugins exist. `jq` is pre-installed on `ubuntu-latest`.

```yaml
- name: dry-run bump-release-version
  run: |
    assert() { [ "$1" = "$2" ] || { echo "FAIL: expected $2, got $1"; exit 1; } }
    assert "$(node --experimental-strip-types .github/scripts/bump-release-version.ts 0.1.0 patch)" "0.1.1"
    assert "$(node --experimental-strip-types .github/scripts/bump-release-version.ts 0.1.0 minor)" "0.2.0"
    assert "$(node --experimental-strip-types .github/scripts/bump-release-version.ts 0.1.0 major)" "1.0.0"

- name: dry-run classify-commits
  run: |
    assert() { [ "$1" = "$2" ] || { echo "FAIL: expected $2, got $1"; exit 1; } }
    classify() { printf '%s\n' "$@" | node --experimental-strip-types .github/scripts/classify-commits.ts; }
    assert "$(classify 'fix: a')" "patch"
    assert "$(classify 'feat: a')" "minor"
    assert "$(classify 'feat!: a')" "major"
    assert "$(classify 'docs: a' 'chore: b')" "none"
    assert "$(classify 'Debug ci version release (#21)')" "none"

- name: dry-run set-plugin-version
  run: |
    PLUGIN_JSON=$(find providers -name "plugin.json" | head -1)
    cp "$PLUGIN_JSON" /tmp/plugin-test.json
    node --experimental-strip-types .github/scripts/set-plugin-version.ts /tmp/plugin-test.json 0.2.0
    VERSION=$(jq -r '.version' /tmp/plugin-test.json)
    [ "$VERSION" = "0.2.0" ] || { echo "FAIL: expected 0.2.0, got $VERSION"; exit 1; }
```

---

## Workflows

| Workflow                        | Trigger                        | Steps                                                                                                  |
| ------------------------------- | ------------------------------ | ------------------------------------------------------------------------------------------------------ |
| `scripts-dry-run.yml`           | PR to `main`, push to `main`   | Dry-run scripts with assertions — blocks merge if scripts are broken                                   |
| `claude-version-prerelease.yml` | push to `**`, excluding `main` | setup → detect changed plugins → bump prerelease version per plugin                                    |
| `claude-version-release.yml`    | push to `main`                 | detect changed plugins → generate app token → bump release versions → restore marketplace sources + one commit + tag and release per plugin (single job). Runs are queued one at a time |

Both versioning workflows call `./.github/actions/claude-config` first to get provider config, then pass those outputs to the shared actions.

---

## Branch Protection

Configured as a Ruleset in GitHub repo settings → Rulesets → `llm-artifacts-protect-main`. Rulesets support a bypass list, which is required for the release workflow to push directly to `main`.

| Rule                            | Setting                                                                       |
| ------------------------------- | ----------------------------------------------------------------------------- |
| Require PR before merge         | Enable — 0 approving reviews (solo repo; bump to 1 when adding collaborators) |
| Require conversation resolution | Enable — all review comments on a PR must be resolved before merge            |
| Restrict deletions              | Enable — prevents branch deletion                                             |
| Block force pushes              | Enable — prevents force pushes                                                |

Bypass list:
- **Repository admin** — allows admins to merge PRs
- **Repo owner** — allows the owner to push to `main`
- **The release GitHub App** — allows the release workflow to push the release commit and tags directly to `main`

Do not add a separate classic branch protection rule for `main`. It is enforced on top of the ruleset and ignores the ruleset bypass list, which blocks the release push.

> Do not enable **Restrict updates** on personal repos — GitHub does not honour role-based bypasses for that rule on personal accounts, which blocks PR merges even for the repo owner.

---

## Debugging

**Diagnosing shell step failures**

When a `run` step exits with a non-zero code and the logs don't show which command failed, add `set -x` at the top of the block. This traces every command and its arguments to stdout before executing it — the last traced line before the exit is the failing command.

```bash
run: |
  set -x
  # ... rest of script
```

Remove `set -x` once the issue is resolved — it leaks environment variable values into logs.

**Diagnosing a rejected push in the release job**

The error code in the push output tells which rule blocked it:
- `GH013` — a ruleset blocked the push. Check that the release GitHub App is in the `llm-artifacts-protect-main` bypass list with mode "Always".
- `GH006` — a classic branch protection rule blocked the push. See [Branch Protection](#branch-protection).

If neither code appears, check that the `generate app token` step succeeded and that the App is installed on this repo.

---
