# TypeScript and Vite config

The repo type-checks with `tsc -b`, run by `npm test` and by `npm run lint:types`, and builds each extension with Vite. Every compiler rule lives in one file, and each project adds only what it needs.

## Files

The config files and what each one is for:

```text
tsconfig.rules.json                        the compiler options every project extends
tsconfig.json                              the solution file: lists the projects
tsconfig.tools.json                        type-checks the vite.config.ts and vitest.config.ts files
vite.config.ts                             the build options every harness shares
vitest.config.ts                           the test, type check and coverage settings
tooling/tsconfig.json                      lists the two projects of tooling/
tooling/tsconfig.source.json               type-checks the source code of tooling
tooling/tsconfig.test.json                 type-checks the tests of tooling/
packages/shared/<topic>/tsconfig*.json     the same three files for one shared package
packages/extensions/<harness>/tsconfig.json         lists the two projects of the harness
packages/extensions/<harness>/tsconfig.source.json  type-checks the source code of its packages
packages/extensions/<harness>/tsconfig.test.json    type-checks the tests of its packages
packages/extensions/<harness>/vite.config.ts        the build options of that harness
```

An extension has no config of its own.

## Type check

`npm run lint:types` runs `tsc -b tsconfig.json`. Use it for a quick type check on your machine.

`npm test` runs the same check, through the `typecheck` setting of `vitest.config.ts`, so a type error in a source file, a test file or a tool config fails the test run, and CI needs no separate step. The setting uses `build: true`, because the root `tsconfig.json` is a solution file: it owns no files and lists the projects to build, and plain `tsc` would check nothing.

```json
{
  "files": [],
  "references": [
    { "path": "./tsconfig.tools.json" },
    { "path": "./packages/shared/statusline" },
    { "path": "./tooling" },
    { "path": "./packages/extensions/pi" },
    { "path": "./packages/extensions/claude-code" }
  ]
}
```

Each project extends `tsconfig.rules.json`. `tooling/`, every shared package and every harness have two: `tsconfig.source.json` for the source code and `tsconfig.test.json` for the `*.test.ts` files.

The `tsconfig.json` of `tooling/`, of every shared package and of every harness is a solution file that lists the two. `tsc -b` builds the projects in dependency order and skips a project whose inputs have not changed.

- `tsconfig.rules.json` sets `strict`, the unused and implicit-return checks, `composite` and `emitDeclarationOnly`.
- A project writes declaration files to its own `.tsbuild/` folder, which git ignores. `composite` requires the output.
- `tsconfig.tools.json` covers `vite.config.ts`, `vitest.config.ts` and `packages/extensions/*/vite.config.ts`. The solution file cannot hold files, so the tool configs need a project of their own.

## A harness project

The harness source project differs from the rules only in how it resolves modules and which files it includes. This is `packages/extensions/pi/tsconfig.source.json`:

```json
{
  "extends": "../../../tsconfig.rules.json",
  "compilerOptions": {
    "module": "esnext",
    "moduleResolution": "bundler"
  },
  "include": ["*/src"],
  "exclude": ["*/src/**/*.test.ts", ".tsbuild"],
  "references": [{ "path": "../../shared/statusline/tsconfig.source.json" }]
}
```

- `module` and `moduleResolution` match Vite, which bundles the packages, while the rules file defaults to `nodenext`.
- `include` covers the `src` folder of every package in the harness, and `exclude` leaves out the tests and the output folder.
- `references` lets the project import the shared package by name. A composite project can only import files it lists or reaches through a reference.

The test project extends the source project and covers only the tests. This is `packages/extensions/pi/tsconfig.test.json`:

```json
{
  "extends": "./tsconfig.source.json",
  "include": ["*/src/**/*.test.ts"],
  "exclude": [".tsbuild"],
  "references": [{ "path": "./tsconfig.source.json" }]
}
```

A setting that only the tests need, such as test globals, goes here, so the source project never sees it.

## Build

Vite builds each package into one minified ES module in `dist/`. The root `vite.config.ts` holds the options every harness shares:

```ts
import { defineConfig } from "vite";

export default defineConfig({
  build: {
    minify: false,
    lib: { formats: ["es"] },
    rolldownOptions: { output: { codeSplitting: false, minify: true } }
  }
});
```

The harness config extends it with the entry and the externals. This is `packages/extensions/pi/vite.config.ts`:

```ts
import { defineConfig, mergeConfig } from "vite";
import baseConfig from "../../../vite.config.ts";

export default mergeConfig(
  baseConfig,
  defineConfig({
    ssr: { noExternal: true },
    build: {
      ssr: true,
      lib: { entry: "src/index.ts", fileName: () => "index.js" },
      rolldownOptions: { external: [/^@earendil-works\//] }
    }
  })
);
```

Each package runs it from its own folder with `vite build --config ../vite.config.ts`.

## Add a harness

- Create `packages/extensions/<harness>/tsconfig.source.json` that extends `../../../tsconfig.rules.json`, includes `*/src`, excludes the tests and references the `tsconfig.source.json` of each shared package it imports, such as `../../shared/statusline/tsconfig.source.json`.
- Create `packages/extensions/<harness>/tsconfig.test.json` that extends the source config, includes the tests and references it.
- Create `packages/extensions/<harness>/tsconfig.json` with `files: []` and a reference to each of the two.
- Add `{ "path": "./packages/extensions/<harness>" }` to `references` in the root `tsconfig.json`.
- Create `packages/extensions/<harness>/vite.config.ts` that extends the root `vite.config.ts` with the entry and the externals.
- Set `"build": "vite build --config ../vite.config.ts"` in each package.
