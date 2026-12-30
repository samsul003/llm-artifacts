# extensions

Each folder is a harness (Claude Code, Pi), and each folder inside it is one extension: an npm package that runs inside that harness. Claude Code calls these packages plugins.

**Harnesses**

| Harness                              | Packages                                                         |
| ------------------------------------ | ---------------------------------------------------------------- |
| [Claude Code](claude-code/README.md) | `@llm-artifacts/cc-statusline`                                   |
| [Pi](pi/README.md)                   | `@llm-artifacts/pi-alias-skills`, `@llm-artifacts/pi-statusline` |

**Add a package**

Create `packages/extensions/<harness>/<package>/package.json` with these fields:

`name` ● `version` ● `repository`

CI finds the package through the workspace pattern `packages/extensions/*/*` in the root `package.json`. The release name is the `name` without the scope.

**Share code between packages**

Put code that two harnesses use in the private package `packages/shared/<topic>/`, such as `packages/shared/statusline/`, and import it by its name, such as `@llm-artifacts/statusline-core`. Do not list it in `dependencies`: the bundle holds its code, and a check fails otherwise. A harness loads one self-contained file, so the package needs a `build` script that bundles `src/` into `dist/` with Vite, and the harness loads the file from there.

The harness's `vite.config.ts` extends the one at the repo root, and each `build` script runs `vite build --config ../vite.config.ts`. Commit `dist/`. `npm run build:extensions` runs every `build` script, and CI fails if a committed bundle is out of date.

**Naming Convention**

`<harness>` is the harness folder and `<package>` is the package folder. The harness in a name is the folder name, except Claude Code, which is `cc`, because the plugin names that start with `claude-` and `claude-code` itself are reserved. The plugin name and the npm name without the scope are equal.

| What     | Pattern                                    | Example                                |
| -------- | ------------------------------------------ | -------------------------------------- |
| Package  | `<verb>-<noun>`                            | `alias-skills`                         |
| Folder   | `packages/extensions/<harness>/<package>/` | `packages/extensions/pi/alias-skills/` |
| npm name | `@llm-artifacts/<harness>-<package>`       | `@llm-artifacts/pi-alias-skills`       |

**Configs**

Configs live in the harness folder, not in the packages: a `tsconfig.json`, a `tsconfig.source.json`, a `tsconfig.test.json` and a `vite.config.ts`. The source config extends the root `tsconfig.rules.json`, which holds every rule, and adds only what the harness needs. The test config extends the source config and covers the `*.test.ts` files.

The `tsconfig.json` only lists the two. A new harness adds its folder as a reference in the root `tsconfig.json`. See [TypeScript and Vite config](../../docs/typescript-config.md).
