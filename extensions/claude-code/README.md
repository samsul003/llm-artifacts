# extensions/claude-code

Each subfolder is one Claude Code plugin with its own `package.json` and `.claude-plugin/plugin.json`.

| Package                            | What it does                                                                   |
| ---------------------------------- | ------------------------------------------------------------------------------ |
| [statusline](statusline/README.md) | Draws the status line under the prompt: tokens, cache, context and rate limits |

**Test**

A plugin test imports `claude-code/testing`, which only the engine provides, so Vitest skips it. `npm run test:claude` runs `claude plugin test` in each plugin.

**Type-check**

Claude Code publishes no types for the `claude-code` module that a plugin imports, and the repo does not carry the engine's own copy. `types/claude-code-api.d.ts` is written by hand and declares only what the plugins here use.

This folder holds the configs for every plugin:

- `tsconfig.source.json` extends the root `tsconfig.rules.json` and adds only what the plugins need: the JSX options, the `claude-code` types and the `src` and `types` of each plugin.
- `tsconfig.test.json` covers the `*.test.tsx` files, and `tsconfig.json` lists the two.
- The root `tsconfig.json` lists it as a project reference, and `lint:types` builds it with `tsc -b`.

The file can drift from the engine, so `tsc` checks our own code against it and `claude plugin validate` checks the calls against the engine. When a plugin uses a new member of the API, add it to the file.
