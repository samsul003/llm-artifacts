# llm-artifacts

A public GitHub repository serving as a distributable marketplace for LLM tooling. Each artifact is one folder that works in every supported tool, and each tool's own code lives in its own folder.

## Table of Contents

- [Harnesses and code conventions](harnesses/README.md)
- [Claude Code](#claude-code)
- [Pi](#pi)
- [Versioning](docs/artifact-versioning.md)
- [Testing a prerelease build](#testing-a-prerelease-build)
- [CI workflows](docs/ci-workflows.md)
- [CI troubleshooting](docs/ci-troubleshooting.md)
- [Branch protection](docs/branch-protection.md)
- [npm publishing](docs/npm-publishing.md)
- [Testing and linting](docs/testing-and-linting.md)
- [TypeScript and Vite config](docs/typescript-config.md)
- [Good to Know](docs/good-to-know.md)
- [Development](#development)
- [Contributing](#contributing)
- [Disclosure](#disclosure)

## Claude Code

Add the marketplace:

```bash
claude plugin marketplace add samsul003/llm-artifacts
```

Install the plugin:

```bash
claude plugin install helix@llm-artifacts
```

Update the plugin:

```bash
claude plugin update helix@llm-artifacts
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

By default, Pi installs for your user, in every project. To install for the current project only, add `-l`. Pi records it in `.pi/settings.json`:

```bash
pi install -l npm:@llm-artifacts/helix
```

Reload a running Pi session to load a new install:

```
/reload
```

Update all installed packages:

```bash
pi update --extensions
```

Update one package:

```bash
pi update --extension npm:@llm-artifacts/helix
```

## Versioning

See [docs/artifact-versioning.md](docs/artifact-versioning.md).

## Testing a prerelease build

See [Artifact Versioning — Testing a Prerelease](docs/artifact-versioning.md#testing-a-prerelease).

## Development

Clone the repo with SSH to contribute or develop artifacts locally:

```bash
git clone git@github.com:samsul003/llm-artifacts.git
```

Clone with HTTPS if you have no SSH key:

```bash
git clone https://github.com/samsul003/llm-artifacts.git
```

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## Disclosure

- **Data:** the artifacts in this repository collect no data. They have no analytics or telemetry and send nothing to the author.
- **Where they run:** inside Claude Code or Pi, on your machine. What those tools send is covered by their own terms, not by this repository.
- **License:** MIT. See [LICENSE](LICENSE).
