# llm-artifacts

A public GitHub repository serving as a distributable marketplace for LLM tooling. Each artifact is one folder that works in every supported tool, and each tool's own code lives in its own folder.

## Table of Contents

- [Layout](#layout)
- [Structure](#structure)
- [Install](#install)
- [Update](#update)
- [Versioning](docs/artifact-versioning.md)
- [Testing a prerelease build](#testing-a-prerelease-build)
- [CI workflows](docs/ci-workflows.md)
- [Tips and Gotchas](docs/tips-and-gotchas.md)
- [Development](#development)
- [Contributing](#contributing)
- [Disclosure](#disclosure)

## Layout

- [`artifacts/<name>/`](artifacts) — a tooling package shared by all tools, such as [helix](artifacts/helix/README.md). It holds the skills and templates once, plus one manifest per tool.
- [`harnesses/<tool>/<package>/`](harnesses/README.md) — code that only one tool uses, such as the Pi package `@llm-artifacts/pi-alias-skills`.

Each folder is published to npm as `@llm-artifacts/<name>`.

## Structure

```bash
llm-artifacts/
├── .claude-plugin/
│   └── marketplace.json
├── artifacts/
│   └── helix/
│       ├── .claude-plugin/plugin.json   ← Claude Code manifest
│       ├── package.json                 ← npm and Pi manifest
│       ├── skills/                      ← shared skills
│       └── templates/
└── harnesses/
    └── pi/
        └── alias-skills/                ← @llm-artifacts/pi-alias-skills
```

## Install

Claude Code:

```bash
claude plugin marketplace add samsul003/llm-artifacts
claude plugin install helix@llm-artifacts
```

Pi:

```bash
pi install npm:@llm-artifacts/helix
pi install npm:@llm-artifacts/pi-alias-skills
```

`pi-alias-skills` adds `/helix:review-code` and `/helix:write-proposal` to Pi. Without it, Pi runs the same skills as `/skill:review-code` and `/skill:write-proposal`.

## Update

```bash
claude plugin update helix@llm-artifacts
```

## Versioning

See [docs/artifact-versioning.md](docs/artifact-versioning.md).

## Testing a prerelease build

See [Artifact Versioning — Testing a Prerelease](docs/artifact-versioning.md#testing-a-prerelease).

## Development

Clone the repo to contribute or develop artifacts locally:

```bash
# SSH (recommended)
git clone git@github.com:samsul003/llm-artifacts.git

# HTTPS
git clone https://github.com/samsul003/llm-artifacts.git
```

## Contributing

1. Fork the repo
2. Create a branch for your artifact or change
3. Validate before opening a PR: `claude plugin validate artifacts/helix`
4. Open a PR against `main`

## Disclosure

- **Data:** the artifacts in this repository collect no data. They have no analytics or telemetry and send nothing to the author.
- **Where they run:** inside Claude Code or Pi, on your machine. What those tools send is covered by their own terms, not by this repository.
- **License:** MIT. See [LICENSE](LICENSE).
