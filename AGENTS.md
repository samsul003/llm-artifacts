# Agent rules

## Git and GitHub

- Commit, push, change branches or post to GitHub only when the user asks.
- Reading git state (`diff`, `status`, `log`, `show`) is always allowed.
- A permission covers only what the user asked for.

## Checks

- Before reporting done, run `npm test`, `npm run test:claude` and every `lint:*` script, and report the output.
- After a change to a harness package or to the code in `lib/` that a harness package imports, run `npm run build:harnesses` first and keep the rebuilt bundles.

## Editing files

- Use the Edit tool, one file at a time. No `sed -i`, Python or heredocs.
- Change only the section needed. Never rewrite a whole file.
- Never edit a task spec. Edit only the files the task names.

## Docs

- A public file never names a private doc: an entry in `docs/` that starts with an underscore.
- Never edit an accepted ADR. A new ADR supersedes it.
- No secrets, keys or tokens in any file.
- Follow [docs/writing-style.md](docs/writing-style.md) for every doc, issue, comment and PR.
