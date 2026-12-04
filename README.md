# llm-artifacts

A public GitHub repository serving as a distributable marketplace for LLM tooling — plugins, skills, and future tooling for other LLM providers. Provider-namespaced so each provider's tooling stays isolated.

## Providers

- [Claude](claude/README.md) — Claude Code plugins and skills

## Structure

```
llm-artifacts/
├── .claude-plugin/
│   └── marketplace.json
├── claude/
│   └── plugins/
│       └── helix/
├── openai/           ← future
└── gemini/           ← future
```

## Install

```bash
# 1. Register as a Claude Code marketplace (once)
claude plugin marketplace add samsul003/llm-artifacts

# 2. Install plugins
claude plugin install helix@llm-artifacts
```

## Update

```bash
claude plugin update helix@llm-artifacts
```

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
3. Validate before opening a PR: `claude plugin validate claude/plugins`
4. Open a PR against `main`
