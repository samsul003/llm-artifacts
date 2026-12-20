# artifacts

Each folder is one artifact: skills and templates shared by every tool, with one manifest per tool.

**Add an artifact**

Create `artifacts/<name>/package.json` with these fields:

`name` ● `version` ● `repository`

Add the manifest of each tool the artifact supports:

- `.claude-plugin/plugin.json` for Claude Code
- a `pi` field in `package.json` for Pi

CI finds the artifact by its folder and writes each release version to every manifest it finds.

To make the artifact installable in Claude Code, add it to `.claude-plugin/marketplace.json`.

**Naming Convention**

`<name>` is the artifact folder.

| What     | Pattern                 | Example                |
| -------- | ----------------------- | ---------------------- |
| Folder   | `artifacts/<name>/`     | `artifacts/helix/`     |
| npm name | `@llm-artifacts/<name>` | `@llm-artifacts/helix` |

**Artifacts**

| Artifact                 | What it does                                                       |
| ------------------------ | ------------------------------------------------------------------ |
| [helix](helix/README.md) | Agentic dev workflows — code review, proposals, and specifications |
