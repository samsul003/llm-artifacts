# Repo layout

Every deliverable and every shared library is a workspace package under `packages/`, grouped by directory. The CI and release scripts are repo tooling in `tooling/`, outside `packages/`. [ADR 0011](adr/0011-workspace-packages-layout.md) records the decision.

**Folders**

| Folder                                    | Holds                                                         | Published | How to add one                                         |
| ----------------------------------------- | ------------------------------------------------------------- | --------- | ------------------------------------------------------ |
| `packages/skills/<name>`                  | A skill plugin for Claude Code and Pi                         | Yes       | [Skills](../packages/skills/README.md)                 |
| `packages/extensions/<harness>/<package>` | An extension that runs inside one harness                     | Yes       | [Extensions](../packages/extensions/README.md)         |
| `packages/mcp/<name>`                     | An MCP server                                                 | Yes       | A folder with a `package.json` and a workspace pattern |
| `packages/shared/<topic>`                 | Code that two packages use, bundled into them                 | Never     | See below                                              |
| `tooling/<job>`                           | The CI and release scripts: `release`, `artifacts` and `lint` | No        | [CI workflows](ci-workflows.md)                        |

**How CI finds a package**

- The root `package.json` lists a workspace pattern per cluster, such as `packages/skills/*`.
- The release lists the packages of those patterns and skips a private one. A new cluster needs one pattern and no code.
- An artifact is named after its package name without the scope, and its tag is `<name>/v<version>`.

**Shared packages**

- A shared package is private and is imported by its name, such as `@llm-artifacts/statusline-core`. Lint fails on a relative import of one.
- A publishable package bundles the code and does not list a shared package in `dependencies`.
- Shared code imports no extension and no skill.
- Two checks in the `test` job enforce the first two rules: `checkPackageVisibility` and `checkSharedDependencies`.

**Add a shared package**

- Create `packages/shared/<topic>/package.json` with `"private": true` and an `exports` entry that points to `src/index.ts`.
- Add the three `tsconfig` files that `packages/shared/statusline` has, and a reference to the folder in the root `tsconfig.json`.
- Import it by name from a package, and add the `tsconfig.source.json` of the shared package to that package's `references`.
