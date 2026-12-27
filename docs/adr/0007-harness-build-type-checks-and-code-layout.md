# 0007 — Harness Build, Type Checks and Code Layout

## Table of Contents

- [Status](#status)
- [Context](#context)
- [Decisions](#decisions)
- [Consequences](#consequences)

---

## Status

Proposed — replaces the `test` steps in [0005](0005-ci-pipeline-and-script-tests.md) (decision 4) and [0006](0006-artifact-and-harness-directory-structure.md) (decision 13). 0005 and 0006 are unchanged and keep their own status. Set it to Accepted when the branch is merged.

## Context

There are now three harness packages: `claude-code-statusline`, `pi-statusline` and `pi-alias-skills`. The two statuslines share code. Four things did not fit the setup before:

- `pi-alias-skills` shipped its TypeScript source and had no build. A harness loads one self-contained file, so a package that imports shared code needs a bundle.
- `lint:types` was two `tsc` calls, `tsc --noEmit && tsc --noEmit -p harnesses`, so every new project meant another call in the script.
- `lib/` held only the CI scripts, constants and types. Code that two harnesses use had no folder.
- Function files were named in kebab-case while the function is camelCase, so a script that finds a function from its file needed a conversion.

The `test` job ran Prettier, `actionlint` and Vitest (0005), then the secret scan and the type check (0006). It did not run the Claude Code plugin tests, which need the Claude Code CLI and cannot run in Vitest.

Rejected alternatives:

- **One `tsconfig` and one build config inside each package** — rejected. Every package repeats them, and a rule change needs one edit per package.
- **A `lint:types` script that runs `tsc` once per project** — rejected. It grows with every package.
- **Bundling with esbuild** — rejected. A second tool next to Vite and Vitest, with its own config and no shared options.
- **Running the Claude Code plugin tests in Vitest** — rejected. The plugin runtime exists only inside `claude plugin test`.
- **Per-check npm scripts for repo checks** — rejected for one check. A plain `node` call is how every other repo script runs.

## Decisions

| #   | Decision                                                                                                                                                                                                                          | Status   | Reason                                                                         |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- | ------------------------------------------------------------------------------ |
| 1   | Harness packages are bundled with Vite. A root `vite.config.ts` holds the shared options, and each harness folder has a `vite.config.ts` that extends it. The package `build` script runs `vite build --config ../vite.config.ts` | Accepted | One tool and one set of options for tests and builds                           |
| 2   | The bundles in `dist/` are committed. `npm run build:harnesses` rebuilds them, and CI fails when `git diff --exit-code -- harnesses` finds a difference                                                                           | Accepted | A harness loads the file from the checkout, and CI proves it is current        |
| 3   | TypeScript configs live in the harness folder, not in the packages: `tsconfig.json`, `tsconfig.source.json`, `tsconfig.test.json` and `vite.config.ts`. `lib/` has the same three `tsconfig` files                                | Accepted | A new package adds no config                                                   |
| 4   | The root `tsconfig.rules.json` holds every compiler rule. The source configs extend it and add only what they need. The root `tsconfig.json` lists the projects as references, and `tsconfig.tools.json` covers the config files  | Accepted | One place for the rules, and the type check does not list projects in a script |
| 5   | `npm run lint:types` runs `tsc -b tsconfig.json`                                                                                                                                                                                  | Accepted | A new harness is one more reference in `tsconfig.json`                         |
| 6   | Code that two harnesses use lives in `lib/<topic>/`, such as `lib/statusline/` and `lib/pi/`, and the packages import it from `src/`                                                                                              | Accepted | The folder name says what the code is for                                      |
| 7   | A file with a function is named after the function in camelCase, such as `formatTokens.ts`. Files in `types/` and `constants/` keep kebab-case names                                                                              | Accepted | The file name is the function name, so no conversion is needed                 |
| 8   | `@anthropic-ai/claude-code` is a pinned dev dependency. `npm run test:claude` runs `claude plugin test` in each Claude Code plugin, and Vitest does not run those tests or count them in coverage                                 | Accepted | CI needs no global install, and the CLI version is the same everywhere         |
| 9   | `lib/scripts/checkMarketplaceEntries.ts` checks that `marketplace.json` lists every plugin folder and points only at folders that exist. CI and contributors run it with `node`                                                   | Accepted | It follows how every other repo script runs                                    |
| 10  | The `test` job runs, in order: restore `node_modules`, secret scan, `lint:files`, `actionlint`, the marketplace check, `lint:types`, the harness build check, `npm test` and `npm run test:claude`                                | Accepted | Cheap checks stop the job first, and every gate runs on each push              |

## Consequences

- A new harness adds its folder with the four config files and one reference in the root `tsconfig.json`.
- A new package under an existing harness adds no config.
- Shared code is imported from `lib/pi/` and `lib/statusline/`.
- A change to a harness package or to the code in `lib/` that it imports needs `npm run build:harnesses`, and the rebuilt bundles are committed.
- A Vite or Rolldown update can change the bundle output, which shows in the diff of `dist/`.
- The Claude Code bundle is built without name mangling, because the plugin engine rejects mangled names that shadow each other.
- Contributors need Betterleaks and `actionlint` installed to run every check locally. Issue #40 plans to move them into a pinned image.
