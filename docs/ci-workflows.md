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
- [Open Questions](#open-questions)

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
      detect-changed-plugins/
        action.yml
      bump-prerelease-version/
        action.yml
      bump-release-version/
        action.yml
      create-release/
        action.yml
  scripts/
    bump-release-version.ts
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
- name: config
  id: config
  uses: ./.github/actions/claude-config

- uses: actions/setup-node@v4
  with:
    node-version: ${{ steps.config.outputs.node-version }}

- uses: ./.github/actions/shared/detect-changed-plugins
  with:
    plugins-path: ${{ steps.config.outputs.plugins-path }}
```

---

## Actions

| Action                           | Inputs                                                   | Outputs                        | Purpose                                                                                                 |
| -------------------------------- | -------------------------------------------------------- | ------------------------------ | ------------------------------------------------------------------------------------------------------- |
| `claude-config`                  | —                                                        | `plugins-path`, `node-version` | Claude-specific config                                                                                  |
| `shared/detect-changed-plugins`  | `plugins-path`                                           | `names` (space-separated)      | Detect which plugins changed since the last release tag — falls back to initial commit if no tag exists |
| `shared/bump-prerelease-version` | `plugin-names`, `plugins-path`, `branch`, `commit-sha`, `github-token` | — | Patch a workspace copy of `plugin.json`, create annotated tag, create GitHub prerelease with patched `plugin.json` as asset — without modifying the branch |
| `shared/bump-release-version`    | `plugin-name`, `plugins-path`                            | `version`                      | Derive semver bump, write final version                                                                 |
| `shared/create-release`          | `plugin-name`, `plugins-path`, `version`, `github-token` | —                              | Commit, tag, create GitHub Release                                                                      |

---

## Scripts

| Script                    | Usage                                                                                     | Purpose                                                                                          |
| ------------------------- | ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `bump-release-version.ts` | `node --experimental-strip-types bump-release-version.ts <version> <patch\|minor\|major>` | Calculate next semver from current version and bump type — used by `bump-release-version` action |
| `set-plugin-version.ts`   | `node --experimental-strip-types set-plugin-version.ts <plugin.json> <version>`           | Write version to `plugin.json` — shared by both prerelease and release actions                   |

---

## Dry-Run: Local

Run these on Node 26 (`nvm use 26`) from the repo root. Each command asserts the output — exits non-zero and prints a failure message if the result is wrong.

```bash
assert() { [ "$1" = "$2" ] || { echo "FAIL: expected $2, got $1"; exit 1; } }

assert "$(node --experimental-strip-types .github/scripts/bump-release-version.ts 0.1.0 patch)" "0.1.1"
assert "$(node --experimental-strip-types .github/scripts/bump-release-version.ts 0.1.0 minor)" "0.2.0"
assert "$(node --experimental-strip-types .github/scripts/bump-release-version.ts 0.1.0 major)" "1.0.0"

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
| `claude-version-release.yml`    | push to `main`                 | setup → detect changed plugins → bump release version → create release (one job per plugin via matrix) |

Both versioning workflows call `./.github/actions/claude-config` first to get provider config, then pass those outputs to the shared actions.

---

## Branch Protection

These constraints must be configured in GitHub repo settings → Branches → `main`. They cannot be enforced via workflow files alone.

| Rule                            | Setting                                                                       |
| ------------------------------- | ----------------------------------------------------------------------------- |
| Require PR before merge         | Enable — 0 approving reviews (solo repo; bump to 1 when adding collaborators) |
| Require status checks to pass   | Enable, strict — branch must be up to date before merge                       |
| Enforce admins                  | Enable — applies to maintainers too                                           |
| Require signed commits          | Enable — all commits must be GPG/SSH signed                                   |
| Require conversation resolution | Enable — all PR comments must be resolved before merge                        |
| Allow force pushes              | Disable                                                                       |
| Allow deletions                 | Disable                                                                       |

Without these, anyone can push directly to `main` and trigger the release workflow unintentionally.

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

---
