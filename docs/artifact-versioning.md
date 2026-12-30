# Artifact Versioning

## Table of Contents

- [Goal](#goal)
- [Branch Naming Convention](#branch-naming-convention)
- [Prerelease Version Format](#prerelease-version-format)
- [Which Commits CI Reads](#which-commits-ci-reads)
- [Semver Bump Rules](#semver-bump-rules)
- [Semver Bump Examples](#semver-bump-examples)
- [Production Release Steps](#production-release-steps)
- [Testing a Prerelease](#testing-a-prerelease)
- [Testing a Prerelease in Pi](#testing-a-prerelease-in-pi)

---

## Goal

Independent semver per artifact, automated on commit and merge — no manual version management.

See [CI Workflows](ci-workflows.md) for the CI implementation: workflows, actions and scripts. [Branch Protection](branch-protection.md) describes the rules on `main`.

---

## Branch Naming Convention

```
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

CI reads the branch name only to put it in the prerelease version.

- Any branch except `main` fires `pipeline-on-stage`.
- The commit type, not the branch name, decides the release. See [Semver Bump Rules](#semver-bump-rules).

---

## Prerelease Version Format

On each push to a branch other than `main` (the stage pipeline), CI computes this version for each changed artifact, patches a copy of the artifact's manifests, publishes the copy to npm under the `canary` dist-tag, and publishes the first manifest as a GitHub prerelease asset — without modifying the branch:

```
<base-version>-<branch>.<timestamp>.g<short-sha>
```

Example:

```
0.1.0-review-code-output-folder.20261204T143022.ga3f9b2c
```

The parts of the example:

| Part                        | Source                               | Notes                                                                    |
| --------------------------- | ------------------------------------ | ------------------------------------------------------------------------ |
| `0.1.0`                     | current base version in the manifest | stripped of any existing prerelease suffix                               |
| `review-code-output-folder` | `github.ref_name`                    | used as-is. A branch of only digits gets a `b` prefix, such as `b007`    |
| `20261204T143022`           | timestamp at job run                 | `YYYYMMDDTHHmmss` UTC                                                    |
| `ga3f9b2c`                  | `g` + first 7 chars of `github.sha`  | traceable back to the exact commit. The `g` keeps a digit-only sha valid |

The `b` and `g` prefixes exist because semver rejects a numeric identifier with a leading zero, such as `007`.

The `canary` dist-tag moves to the newest prerelease of any branch. `npm install @llm-artifacts/helix` still installs the stable version. To test a branch with an npm install, use its exact version.

Each push also deletes the previous prerelease release and tag of the same branch, so only the newest prerelease per branch is kept.

---

## Which Commits CI Reads

On every push to `main`, CI decides for each artifact on its own. The commit that started the run does not matter.

- CI finds the artifact's last tag, `<name>/v<version>`.
- It lists the commits since that tag that changed the artifact's folder.
- It reads their subjects and takes the highest bump. See [Semver Bump Rules](#semver-bump-rules).
- If the list has no `feat`, `fix` or breaking commit, the artifact is not released.

What follows from this:

- A `docs:` or `chore:` push still releases an earlier `feat` that has no release yet, because that `feat` is still in the list.
- A run that is skipped, for example by `[skip ci]` in the commit message, leaves its commits unreleased until the next run.

An artifact with no tag yet is different. CI reads every commit subject in the history, not only those that touched the folder, and starts from the version in the manifest. An artifact at `0.1.0` with one `feat` is released as `0.2.0`.

---

## Semver Bump Rules

CI reads the commit subjects described in [Which Commits CI Reads](#which-commits-ci-reads). The highest bump wins — commit order does not matter.

| Commit                                                         | Bump  | Example            |
| -------------------------------------------------------------- | ----- | ------------------ |
| `feat!:`, `fix!:`, `feat(scope)!:`, `fix(scope)!:`             | major | `0.1.0` → `1.0.0`  |
| `BREAKING CHANGE` anywhere in the message, on any type         | major | `0.1.0` → `1.0.0`  |
| `feat:`, `feat(scope):`                                        | minor | `0.1.0` → `0.2.0`  |
| `fix:`, `fix(scope):`                                          | patch | `0.1.0` → `0.1.1`  |
| `refactor:`, `test:`, `docs:`, `chore:`, and any of them + `!` | none  | no release created |

- A plain `feat:` is always minor, never major.
- Only a breaking change bumps major: `!` on `feat` or `fix`, or `BREAKING CHANGE` in the message.
- `!` on any other type, such as `refactor!:`, does not release.
- The script applies no special rule for versions below `1.0.0`.

A squash merge uses the PR title as the commit subject on `main`, which is one of the subjects CI reads. A title with a type, such as `feat:`, adds that bump. A title with no type, such as `Update review command`, adds none.

---

## Semver Bump Examples

The bump that each set of commits gives:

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

## Production Release Steps

A push to `main` runs `pipeline-on-production`. The release job handles all released artifacts in these steps, in this order:

1. Write the new version to every manifest of each artifact.
2. Set the package-source entries in `.claude-plugin/marketplace.json` back to relative paths.
3. Refresh `package-lock.json` with `npm install --package-lock-only`, because npm records the version of each workspace package in it. Commit the manifests and the lockfile in one commit, `chore(release): publish updated artifacts`, and push it to `main`.
4. For each artifact, publish it to npm under `latest`. A version that is already on npm is skipped.
5. Tag it `<name>/v<version>` and push the tag.
6. Create the GitHub Release.

A new release run waits for a running one, so it reads the latest tag.

The release commit starts with `chore(release):`, and `pipeline-on-production.yml` skips a push with that message.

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

If auto-update is enabled for `llm-artifacts` (off by default — toggle it under `/plugin` > Marketplaces), Claude Code refreshes the marketplace and updates installed plugins automatically at the start of each session.

**3. Return to the stable release:**

```bash
claude plugin marketplace remove llm-artifacts
claude plugin marketplace add samsul003/llm-artifacts
claude plugin install helix@llm-artifacts
```

**Why remove and re-add to switch branches?**

`marketplace update` always fetches from the ref the marketplace is currently pinned to. To point it at a different branch, remove it and re-add with the new ref. Once pinned, `marketplace update` is all you need for subsequent pushes.

**Why not install directly from the prerelease GitHub Release asset?**

Claude Code's marketplace installer reads `plugin.json` from the cloned repo, not from release assets.

Update or install fails after switching branches? See [Good to Know](good-to-know.md).

---

## Testing a Prerelease in Pi

Pi installs a prerelease from npm by its exact version. Print the version of the newest prerelease of any branch:

```bash
npm view @llm-artifacts/helix dist-tags.canary
```

For the prerelease of your own branch, take the version from the tag of its GitHub prerelease, which is `helix--v<version>`.

**1. Install the prerelease for this project only:**

```bash
pi install -l npm:@llm-artifacts/helix@<version>
```

A project install leaves the global install unchanged.

**2. Reload a running Pi session:**

```
/reload
```

**3. Check what is installed:**

```bash
pi list --approve
```

The list shows the project package with its version in the name. Without `--approve`, Pi lists only the global packages.

**4. Remove the prerelease:**

```bash
pi remove -l --approve npm:@llm-artifacts/helix@<version>
```

Use the same source string as in step 1, including the version.

Pi package commands fail or show nothing? See [Good to Know](good-to-know.md).
