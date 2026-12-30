# 0011 — Workspace Packages Layout

## Table of Contents

- [Status](#status)
- [Context](#context)
- [Decisions](#decisions)
- [Consequences](#consequences)

## Status

Accepted — replaces the folder layout and the script location in these decisions: [0005](0005-ci-pipeline-and-script-tests.md) decision 3, [0006](0006-artifact-and-harness-directory-structure.md) decision 7, [0007](0007-harness-build-type-checks-and-code-layout.md) decisions 2, 3, 6, 9 and 10, [0008](0008-skills-folder-name.md) decisions 1 and 3, and [0009](0009-extensions-folder-name.md) decisions 1, 3 and 4. The folder names `skills` and `extensions` and the meaning of "artifact" and "harness" stay as 0008 and 0009 decided. 0005 to 0009 are unchanged and keep their own status.

## Context

The top-level folders grew one after the other: `skills/`, `extensions/` and `lib/`. Each had its own rules, and none was a uniform package. Four things did not fit:

- `lib/` held two unrelated things: the CI and release scripts, and the code that both statuslines share.
- An extension imported shared code by a relative path of five or six `../`. The shared code was not a package, so only lint rules on paths limited what an extension could use.
- The release found artifacts through two hardcoded folders, so a new kind of deliverable needed a code change, a constant and a test.
- The top-level layout had been renamed or moved four times (0001, 0002, 0006, 0008 and 0009), and each change touched CI, tags or the marketplace.

A web-search MCP server is planned as a published npm package and had no place in the repo.

Rejected alternatives:

- **Keep the three top-level folders and add `mcp/`** — rejected. Every new folder repeats the same hardcoded discovery, and `lib/` stays two unrelated things.
- **A `kind` field in each `package.json`** — rejected. The folder already says what a package is, and a field can disagree with it.
- **Publish the shared code as an npm package** — rejected. Users would install a package that nobody uses on its own, and a version of it would need its own release.
- **Copy the shared code into each extension** — rejected. The copies drift.
- **A task runner now** — deferred. Nx or Turborepo comes after the MCP server has moved.

## Decisions

| #   | Decision                                                                                                                                                                                                                                                                      | Status   | Reason                                                             |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- | ------------------------------------------------------------------ |
| 1   | Every deliverable and every shared library is a workspace package under `packages/`, grouped by directory: `packages/skills/<name>`, `packages/extensions/<tool>/<package>`, `packages/mcp/<name>` and `packages/shared/<name>`                                               | Accepted | One shape for every package, and the folder says what it is        |
| 2   | Code that two packages use lives in `packages/shared/<topic>` and is imported by name, such as `@llm-artifacts/statusline-core`. Lint fails on a relative import of shared code, and on shared code that imports an extension or a skill                                      | Accepted | A package has a public entry, and the import direction is checked  |
| 3   | A package under `packages/shared` is private and no other package is. A publishable package bundles its shared code and does not list a shared package in `dependencies`. Two checks in the `test` job fail otherwise: `checkPackageVisibility` and `checkSharedDependencies` | Accepted | Shared code never reaches npm alone, and a bundle cannot miss it   |
| 4   | The CI and release scripts live in `tooling/<job>/`: `release`, `artifacts` and `lint`. Each job has its own `constants/` and `types/`, and lint fails when tooling imports a package                                                                                         | Accepted | The scripts are repo tooling, not a package, and each job is small |
| 5   | The release lists artifacts from the `workspaces` of the root `package.json` and skips private packages. An artifact is named after its package name without the scope. A new cluster needs one workspace pattern, and no code                                                | Accepted | Discovery follows the packages, not a list in code                 |
| 6   | `SKILLS_DIR` and `EXTENSIONS_DIR` are deleted, and `SHARED_DIR` names the private cluster                                                                                                                                                                                     | Accepted | The workspaces own the folder list                                 |
| 7   | Each of `packages/extensions/pi`, `packages/extensions/claude-code`, `packages/shared/<topic>` and `tooling` has its own `tsconfig.json`, `tsconfig.source.json` and `tsconfig.test.json`. The root `tsconfig.json` references them                                           | Accepted | A new project is one more reference                                |
| 8   | CI checks the committed bundles with `git diff --exit-code -- packages/extensions`, and `npm run build:extensions` keeps its name                                                                                                                                             | Accepted | The check names the folder it works on                             |
| 9   | Plugin names, npm names and tags do not change                                                                                                                                                                                                                                | Accepted | Installed copies keep working                                      |

## Consequences

- `.claude-plugin/marketplace.json` uses sources such as `"source": "./packages/skills/helix"` and `"source": "./packages/extensions/claude-code/statusline"`.
- The `repository.directory` field of each moved package changes, and reaches npm with the next publish of that package.
- The detect job in the release flow diffs each package folder against its last release tag, so every moved package shows as changed once. The release step classifies the commit subjects since the tag, and a `refactor`, `chore` or `docs` commit gives no release, so the moves publish nothing.
- A user who pinned the marketplace to an old ref keeps the old path until they update.
- A path that still says `lib/scripts`, `skills/` or `extensions/` at the top level breaks the workflow steps, the type check or the build check.
- A new package of a new kind is a folder under `packages/` and a workspace pattern. A published one also needs an entry in the release workflows if its kind needs a new build step.
