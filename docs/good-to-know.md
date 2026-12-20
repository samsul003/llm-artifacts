# Good to Know

## Table of Contents

- [Inspecting an Artifact](#inspecting-an-artifact)
- [Inspecting a Package in Pi](#inspecting-a-package-in-pi)
- [Artifact changes on a feature branch do not show up](#artifact-changes-on-a-feature-branch-do-not-show-up)
- [No prerelease is published for a feature branch](#no-prerelease-is-published-for-a-feature-branch)
- [No release is published on main](#no-release-is-published-on-main)
- [Installed version shows a commit hash](#installed-version-shows-a-commit-hash)
- [Update fails because the remote branch is not found](#update-fails-because-the-remote-branch-is-not-found)
- [`npm lint:files` reports an unknown command](#npm-lintfiles-reports-an-unknown-command)
- [Files fail the format check](#files-fail-the-format-check)
- [`npm run lint:workflows` fails because actionlint is missing](#npm-run-lintworkflows-fails-because-actionlint-is-missing)
- [Scripts fail on an older Node version](#scripts-fail-on-an-older-node-version)
- [A Pi project package is missing or cannot be removed](#a-pi-project-package-is-missing-or-cannot-be-removed)

---

## Inspecting an Artifact

Run these in your shell, not inside a Claude Code session. List the installed plugins:

```bash
claude plugin list
```

Show the details of one plugin:

```bash
claude plugin details helix
```

What each command shows:

| Command                               | Shows                                                           |
| ------------------------------------- | --------------------------------------------------------------- |
| `claude plugin list`                  | Installed version, scope and status                             |
| `claude plugin details <plugin-name>` | Version, description, components and the token cost per session |

- **Version:** a release shows `0.1.2`. A feature branch shows a commit hash, as described in [Testing a Prerelease](artifact-versioning.md#testing-a-prerelease).
- **Components:** commands are counted as skills. `review-code` appears under `Skills`.
- **Token cost:** `Always-on` is added to every session. `on-invoke` is paid each time the component runs.

## Inspecting a Package in Pi

List the installed packages and the folder of each:

```bash
pi list
```

`pi list` does not show versions. Read the version from the `package.json` in the folder it prints:

```bash
jq -r .version ~/.pi/agent/npm/node_modules/@llm-artifacts/helix/package.json
```

## Artifact changes on a feature branch do not show up

You pushed an artifact change to a feature branch, but the installed artifact behaves as before.

| Part       | Detail                                                                                                                        |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Cause      | The marketplace is not pinned to the branch, so it still tracks the default branch. A push to another branch never reaches it |
| Check      | `claude plugin list` shows a release version such as `0.1.2` instead of a commit hash                                         |
| Fix        | Pin the marketplace to the branch with step 1 of [Testing a Prerelease](artifact-versioning.md#testing-a-prerelease)          |
| After that | Run step 2 of [Testing a Prerelease](artifact-versioning.md#testing-a-prerelease) after each new push to pick it up           |
| Note       | Claude Code reads the cloned repo, not GitHub release assets, so it cannot install the prerelease build                       |
| npm        | The npm `canary` build installs by its exact version                                                                          |

## No prerelease is published for a feature branch

The run succeeds, but nothing appears under Releases.

| Part         | Detail                                                                                                                                                                                                   |
| ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Rule         | The prerelease version contains the branch name: `<manifest version>-<branch>.<timestamp>.g<short-sha>`                                                                                                  |
| Convention   | Name branches `<issue-number>-<short-description>`, or `<topic>-<short-description>` when there is no issue, as described in [Branch Naming Convention](artifact-versioning.md#branch-naming-convention) |
| New artifact | The artifact folder needs at least one manifest: `.claude-plugin/plugin.json`, `plugin.json` or `package.json`. Without one it is skipped and the run still succeeds                                     |

## No release is published on main

The run succeeds, but no new version or tag exists.

| Part         | Detail                                                                                                                                                    |
| ------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Rule         | The commits since the artifact's last tag must include `feat:`, `fix:` or a breaking change. A squash merge uses the PR title as the commit               |
| Otherwise    | The artifact is skipped and the run still succeeds                                                                                                        |
| New artifact | No tag exists yet, so every commit in the repo history is classified, not only the artifact's folder. The first release bumps `version` in every manifest |
| Fix          | Give the PR title a conventional type, as described in [Semver Bump Rules](artifact-versioning.md#semver-bump-rules)                                      |

## Installed version shows a commit hash

`claude plugin list` shows a value such as `aecf165cf731` instead of `0.1.2`.

| Part  | Detail                                                                                                                            |
| ----- | --------------------------------------------------------------------------------------------------------------------------------- |
| Cause | The marketplace is pinned to a feature branch, so the commit hash is used as the version                                          |
| Fix   | Not a fault. To return to a release version, follow step 3 of [Testing a Prerelease](artifact-versioning.md#testing-a-prerelease) |

## Update fails because the remote branch is not found

`claude plugin update helix@llm-artifacts` fails while cloning:

```bash
fatal: Remote branch <branch> not found in upstream origin
```

Cause, check, fix and prevention:

| Part       | Detail                                                                                                          |
| ---------- | --------------------------------------------------------------------------------------------------------------- |
| Cause      | The marketplace is still pinned to a feature branch that was deleted, usually after its PR was merged           |
| Check      | `claude plugin details helix` shows no version, no description and `Skills (0)`                                 |
| Fix        | Return to the stable release with step 3 of [Testing a Prerelease](artifact-versioning.md#testing-a-prerelease) |
| Prevention | Run step 3 before deleting or merging the branch you tested                                                     |

## `npm lint:files` reports an unknown command

| Part  | Detail                                                                        |
| ----- | ----------------------------------------------------------------------------- |
| Cause | Custom scripts need `run`. Only `test` works without it                       |
| Fix   | Use `npm run lint:files`, `npm run lint:workflows` and `npm run repair:files` |

## Files fail the format check

`npm run lint:files` reports unformatted files, or the CI step `lint files` fails.

| Part  | Detail                                                       |
| ----- | ------------------------------------------------------------ |
| Cause | A file does not match the Prettier format                    |
| Fix   | Run `npm run repair:files`, then stage and commit the result |

## `npm run lint:workflows` fails because actionlint is missing

| Part  | Detail                                                                |
| ----- | --------------------------------------------------------------------- |
| Cause | `actionlint` is a separate tool and is not installed by `npm install` |
| Fix   | `brew install actionlint`, then run `npm run lint:workflows` again    |

## Scripts fail on an older Node version

| Part  | Detail                                                             |
| ----- | ------------------------------------------------------------------ |
| Cause | The scripts run TypeScript directly, which needs Node 26 or newer  |
| Check | `node --version`                                                   |
| Fix   | Upgrade to Node 26 or newer, as set in `engines` in `package.json` |

## A Pi project package is missing or cannot be removed

`pi list` does not show a package that you installed with `-l`, or `pi remove -l` prints "Project is not trusted":

| Part  | Detail                                                                          |
| ----- | ------------------------------------------------------------------------------- |
| Cause | Pi ignores the local files of a project until you trust them                    |
| Fix   | Add `--approve`, as in `pi list --approve` or `pi remove -l --approve <source>` |
