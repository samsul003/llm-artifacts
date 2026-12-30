# skills

Each folder is one artifact: skills and templates shared by every tool, with one manifest per tool.

**Artifacts**

| Artifact                 | What it does                                                       |
| ------------------------ | ------------------------------------------------------------------ |
| [helix](helix/README.md) | Agentic dev workflows — code review, proposals, and specifications |

**Add an artifact**

Create `packages/skills/<name>/package.json` with these fields:

`name` ● `version` ● `repository`

Add the manifest of each tool the artifact supports:

- `.claude-plugin/plugin.json` for Claude Code
- a `pi` field in `package.json` for Pi

CI finds the artifact through the workspace pattern `packages/skills/*` in the root `package.json` and writes each release version to every manifest it finds.

To make the artifact installable in Claude Code, add it to `.claude-plugin/marketplace.json`.

**Naming Convention**

`<name>` is the artifact folder.

| What     | Pattern                   | Example                  |
| -------- | ------------------------- | ------------------------ |
| Folder   | `packages/skills/<name>/` | `packages/skills/helix/` |
| npm name | `@llm-artifacts/<name>`   | `@llm-artifacts/helix`   |
