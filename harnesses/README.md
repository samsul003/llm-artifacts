# harnesses

Code that only one tool uses. Each folder is a tool, and each folder inside it is one npm package, published as `@llm-artifacts/<package>`. Shared skills and templates are not here: they live in [`artifacts/`](../artifacts).

| Tool               | Packages                         |
| ------------------ | -------------------------------- |
| [Pi](pi/README.md) | `@llm-artifacts/pi-alias-skills` |

A new package needs a `package.json` with `name`, `version` and `repository`. CI finds it by that file (`harnesses/<tool>/<package>/package.json`) and releases it under its package name without the scope.
