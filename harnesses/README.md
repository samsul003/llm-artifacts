# harnesses

Each folder is a harness, and each folder inside it is one npm package.

**Add a package**

Create `harnesses/<harness>/<package>/package.json` with these fields:

`name` ● `version` ● `repository`

CI finds the package by that file. The release name is the `name` without the scope.

**Share code between packages**

Put code that two harnesses use in `lib/<topic>/`, such as `lib/statusline/` and import it from the package's `src/`. A harness loads one self-contained file, so the package needs a `build` script that bundles `src/` into `dist/` with Vite, and the harness loads the file from there. The harness's `vite.config.ts` extends the one at the repo root, and each `build` script runs `vite build --config ../vite.config.ts`. Commit `dist/`. `npm run build:harnesses` runs every `build` script, and CI fails if a committed bundle is out of date.

**Naming Convention**

`<harness>` is the harness folder and `<package>` is the package folder.

| What     | Pattern                              | Example                          |
| -------- | ------------------------------------ | -------------------------------- |
| Package  | `<verb>-<noun>`                      | `alias-skills`                   |
| Folder   | `harnesses/<harness>/<package>/`     | `harnesses/pi/alias-skills/`     |
| npm name | `@llm-artifacts/<harness>-<package>` | `@llm-artifacts/pi-alias-skills` |

**Code conventions**

These apply to `harnesses/` and `lib/`.

- One function per file. The file name is the function name in camelCase, such as `formatTokens.ts`, and its test sits next to it as `<file-name>.test.ts`. The files in `types/` and `constants/` keep kebab-case names.
- A helper that only one file uses stays a function in that file, not exported. It gets its own file once a second file needs it.
- One type per file in `types/`. The parameter type of a function is named `<FunctionName>Options`.
- Constants live in `constants/`, one file per concept, grouped in an object such as `CONTEXT_USAGE_LEVEL`. Use a constant for a string that the code compares or reuses, except where the engine needs a literal, such as an event name.
- Every folder has an `index.ts` that re-exports its files.
- Prefer destructuring, `map` and `reduce`. Do not nest ternaries, and split a function that does several things.
- Put a comment on its own line above the code it explains, never at the end of a line, and only when it helps.
- Configs live in the harness folder, not in the packages: a `tsconfig.json`, a `tsconfig.source.json`, a `tsconfig.test.json` and a `vite.config.ts`. The source config extends the root `tsconfig.rules.json`, which holds every rule, and adds only what the harness needs. The test config extends the source config and covers the `*.test.ts` files. The `tsconfig.json` only lists the two. A new harness adds its folder as a reference in the root `tsconfig.json`. See [TypeScript and Vite config](../docs/typescript-config.md).

**Harnesses**

| Harness                              | Packages                                                         |
| ------------------------------------ | ---------------------------------------------------------------- |
| [Claude Code](claude-code/README.md) | `@llm-artifacts/claude-code-statusline`                          |
| [Pi](pi/README.md)                   | `@llm-artifacts/pi-alias-skills`, `@llm-artifacts/pi-statusline` |
