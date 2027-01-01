# Agent rules

## Scope

- A permission covers only what the user asked for.
- Never edit a task spec. Edit only the files the task names.

## Checks

- Before reporting done, run `npm test`, `npm run test:claude` and every `lint:*` script, and report the output.
- After a change to an extension or to the code in `packages/shared/` that an extension imports, run `npm run build:extensions` first and keep the rebuilt bundles.

## Code

These apply to `packages/extensions/`, `packages/shared/` and `tooling/`. The import layers, the order of functions in a file and similar rules are in `oxlint.config.ts`, and the compiler rules are in `tsconfig.rules.json`. Do not copy them here.

- A concept lives in one folder: `constants.ts`, `types.ts`, `utils/` and an `index.ts`. Constants and types never share a file. Slice a concept that grows about 10x.
- A function file is named after its function in camelCase, such as `formatTokens.ts`, with its test beside it as `<file-name>.test.ts`.
- A function takes a domain type as its parameter. When no domain type fits, name the parameter object `<FunctionName>Options`.
- Group constants in an object such as `CONTEXT_USAGE_LEVEL`. Use a constant for a string the code compares or reuses, except where the engine needs a literal, such as an event name.
- Every folder has an `index.ts` that re-exports its files.

## Docs

- A public file never names a private doc: an entry in `docs/` that starts with an underscore.
- Never edit an accepted ADR. A new ADR supersedes it.
- No secrets, keys or tokens in any file.
- Follow [docs/writing-style.md](docs/writing-style.md) for every doc, issue, comment and PR.
