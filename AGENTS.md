# Agent rules

## Git and GitHub

- Commit, push, change branches or post to GitHub only when the user asks.
- Reading git state (`diff`, `status`, `log`, `show`) is always allowed.
- A permission covers only what the user asked for.

## Checks

Before reporting done, run and report the output of `npm test`, `npm run lint:files`, `npm run lint:workflows` and `npm run lint:types`.

## Editing files

- Use the Edit tool, one file at a time. No `sed -i`, Python or heredocs.
- Change only the section needed. Never rewrite a whole file.
- Never edit a task spec. Edit only the files the task names.

## Docs

- A public file never names a private doc: an entry in `docs/` that starts with an underscore.
- Never edit an accepted ADR. A new ADR supersedes it.
- No secrets, keys or tokens in any file.
- Follow [docs/writing-style.md](docs/writing-style.md) for every doc, issue, comment and PR.
