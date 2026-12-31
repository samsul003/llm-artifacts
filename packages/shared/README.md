# shared

Each folder is a private package that code in `packages/extensions/` imports by its name. A package here is bundled into the extension that uses it and is never published.

**Packages**

| Package                     | Folder        | What it holds                                                                                            |
| --------------------------- | ------------- | -------------------------------------------------------------------------------------------------------- |
| `@llm-artifacts/statusline` | `statusline/` | The statusline library: the adapter, core and renderer layers behind one entry point, `createStatusline` |

**Rules**

- Import a shared package by its name, such as `@llm-artifacts/statusline`, never by a relative path. Lint fails on a path import.
- Shared code never imports an extension or a skill. Lint fails on that too.
- A publishable package does not list a shared package in `dependencies`. The bundle holds its code, and a check fails otherwise.
- The `exports` entry of a package points to `src/index.ts`.

**Add a shared package**

- Create `packages/shared/<topic>/package.json` with `"private": true` and an `exports` entry that points to `src/index.ts`.
- Add the three `tsconfig` files that `packages/shared/statusline` has, and a reference to the folder in the root `tsconfig.json`.
- Import it by name from a package, and add the `tsconfig.source.json` of the shared package to that package's `references`.

See [Repo layout](../../docs/repo-layout.md).
