# harnesses

Each folder is a harness, and each folder inside it is one npm package.

**Add a package**

Create `harnesses/<harness>/<package>/package.json` with these fields:

`name` ● `version` ● `repository`

CI finds the package by that file. The release name is the `name` without the scope.

**Naming Convention**

`<harness>` is the harness folder and `<package>` is the package folder.

| What     | Pattern                              | Example                          |
| -------- | ------------------------------------ | -------------------------------- |
| Package  | `<verb>-<noun>`                      | `alias-skills`                   |
| Folder   | `harnesses/<harness>/<package>/`     | `harnesses/pi/alias-skills/`     |
| npm name | `@llm-artifacts/<harness>-<package>` | `@llm-artifacts/pi-alias-skills` |

**Harnesses**

| Harness            | Package                          |
| ------------------ | -------------------------------- |
| [Pi](pi/README.md) | `@llm-artifacts/pi-alias-skills` |
