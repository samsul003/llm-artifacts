# llm-artifacts

A public GitHub repository serving as a distributable marketplace for LLM tooling — plugins, skills, and future tooling for other LLM providers. Provider-namespaced so each provider's tooling stays isolated.

## Table of Contents

- [Providers](#providers)
- [Structure](#structure)
- [Install](#install)
- [Update](#update)
- [Versioning](docs/plugin-versioning.md)
- [Testing a prerelease build](#testing-a-prerelease-build)
- [CI workflows](docs/ci-workflows.md)
- [Tips and Gotchas](docs/tips-and-gotchas.md)
- [Development](#development)
- [Contributing](#contributing)
- [Disclosure](#disclosure)

## Providers

- [Claude](providers/claude/README.md) — Claude Code plugins and skills

## Structure

```bash
llm-artifacts/
├── .claude-plugin/
│   └── marketplace.json
├── providers/
│   ├── claude/
│   │   └── plugins/
│   │       └── helix/
│   ├── openai/       ← future
│   └── gemini/       ← future
```

## Install

1. Register as a Third-party Marketplace:

```bash
claude plugin marketplace add samsul003/llm-artifacts
```

2. Install plugins:

```bash
claude plugin install helix@llm-artifacts
```

## Update

```bash
claude plugin update helix@llm-artifacts
```

## Versioning

See [docs/plugin-versioning.md](docs/plugin-versioning.md).

## Testing a prerelease build

See [Plugin Versioning — Testing a Prerelease](docs/plugin-versioning.md#testing-a-prerelease).

## Development

Clone the repo to contribute or develop plugins locally:

```bash
# SSH (recommended)
git clone git@github.com:samsul003/llm-artifacts.git

# HTTPS
git clone https://github.com/samsul003/llm-artifacts.git
```

## Contributing

1. Fork the repo
2. Create a branch for your plugin or change
3. Validate before opening a PR: `claude plugin validate providers/claude/plugins`
4. Open a PR against `main`

## Disclosure

- **Data:** the plugins in this repository collect no data. They have no analytics or telemetry and send nothing to the author.
- **Where they run:** inside Claude Code, on your machine. What Claude Code itself sends is covered by Anthropic's terms, not by this repository.
- **License:** MIT. See [LICENSE](LICENSE).
