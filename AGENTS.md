# Agent rules

## Git and GitHub

- Commit, push, change branches or post to GitHub only when the user asks.
- Reading git state (`diff`, `status`, `log`, `show`) is always allowed.
- A permission covers only what the user asked for.

## Checks

- Before reporting done, run `npm test`, `npm run test:claude` and every `lint:*` script, and report the output.
- After a change to an extension or to the code in `packages/shared/` that an extension imports, run `npm run build:extensions` first and keep the rebuilt bundles.

## Code

These apply to `packages/extensions/`, `packages/shared/` and `tooling/`. The import layers, the order of functions in a file and similar rules are in `oxlint.config.ts`, and the compiler rules are in `tsconfig.rules.json`. Do not copy them here.

- One function per file. The file name is the function name in camelCase, such as `formatTokens.ts`, and its test sits next to it as `<file-name>.test.ts`. The files in `types/` and `constants/` keep kebab-case names.
- A helper that only one file uses stays a function in that file, not exported, and gets its own file once a second file needs it.
- One type per file in `types/`. The parameter type of a function is named `<FunctionName>Options`.
- Constants live in `constants/`, one file per concept, grouped in an object such as `CONTEXT_USAGE_LEVEL`. Use a constant for a string that the code compares or reuses, except where the engine needs a literal, such as an event name.
- Every folder has an `index.ts` that re-exports its files.
- Prefer `map` and `reduce`, and split a function that does several things.
- Write a comment only when it helps.

## Editing files

- Use the Edit tool, one file at a time. No `sed -i`, Python or heredocs.
- Change only the section needed. Never rewrite a whole file.
- Never edit a task spec. Edit only the files the task names.

## Docs

- A public file never names a private doc: an entry in `docs/` that starts with an underscore.
- Never edit an accepted ADR. A new ADR supersedes it.
- No secrets, keys or tokens in any file.
- Follow [docs/writing-style.md](docs/writing-style.md) for every doc, issue, comment and PR.
