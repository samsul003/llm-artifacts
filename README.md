# llm-artifacts

Skills and extensions for Claude Code and Pi, installed from one marketplace and one npm scope.

An example of what the Claude Code status line draws:

```text
learning-topics claude-sonnet-5-5                ↑46 ↓12.2k ♻7.2M ✔99.7% 338k/1M ◔33.8% 5h:14% 7d:24%
```

**What it holds**

| Name                                                                  | Type      | Works in        | What it does                                                     |
| --------------------------------------------------------------------- | --------- | --------------- | ---------------------------------------------------------------- |
| [helix](packages/skills/helix/README.md)                              | Skills    | Claude Code, Pi | Code review, proposals and specifications                        |
| [cc-statusline](packages/extensions/claude-code/statusline/README.md) | Extension | Claude Code     | Draws the status line: tokens, cache, context and rate limits    |
| [pi-alias-skills](packages/extensions/pi/alias-skills/README.md)      | Extension | Pi              | Aliases the skills of installed packages as `/<package>:<skill>` |
| [pi-statusline](packages/extensions/pi/statusline/README.md)          | Extension | Pi              | Replaces the footer with one line of tokens, cache and context   |

## Claude Code

Add the marketplace:

```bash
claude plugin marketplace add samsul003/llm-artifacts
```

Install a plugin:

```bash
claude plugin install helix@llm-artifacts
claude plugin install cc-statusline@llm-artifacts
```

Update a plugin:

```bash
claude plugin update helix@llm-artifacts
```

Remove a plugin:

```bash
claude plugin uninstall helix@llm-artifacts
```

## Pi

Install the skills:

```bash
pi install npm:@llm-artifacts/helix
```

Install the extension that adds `/helix:review-code` and `/helix:write-proposal`. Without it, Pi runs the same skills as `/skill:review-code` and `/skill:write-proposal`:

```bash
pi install npm:@llm-artifacts/pi-alias-skills
```

Install the footer:

```bash
pi install npm:@llm-artifacts/pi-statusline
```

Pi installs for your user, in every project. Add `-l` to install for the current project only. Reload a running session to load a new install:

```
/reload
```

Update all installed packages:

```bash
pi update --extensions
```

Remove a package:

```bash
pi remove npm:@llm-artifacts/helix
```

## Contribute

| Doc                                                | What it covers                                                   |
| -------------------------------------------------- | ---------------------------------------------------------------- |
| [CONTRIBUTING.md](CONTRIBUTING.md)                 | Branch name, checks and PR rules                                 |
| [Repo layout](docs/repo-layout.md)                 | The folders under `packages/` and `tooling/`, and how to add one |
| [Extensions](packages/extensions/README.md)        | Add a package and share code between packages                    |
| [Skills](packages/skills/README.md)                | Add a skill artifact                                             |
| [Testing and linting](docs/testing-and-linting.md) | The checks to run before you push                                |
| [Versioning](docs/artifact-versioning.md)          | How versions and prereleases work                                |
| [CI workflows](docs/ci-workflows.md)               | The pipeline, with [troubleshooting](docs/ci-troubleshooting.md) |
| [Good to know](docs/good-to-know.md)               | Gotchas                                                          |

## Disclosure

- **Data:** the artifacts in this repository collect no data, have no analytics or telemetry and send nothing to the author.
- **Where they run:** inside Claude Code or Pi, on your machine. What those tools send is covered by their own terms, not by this repository.
- **License:** MIT. See [LICENSE](LICENSE).
