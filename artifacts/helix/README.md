# helix

A set of agentic dev workflow skills — code review, proposals, and specifications — for Claude Code and Pi.

## Claude Code

Add the marketplace:

```bash
claude plugin marketplace add samsul003/llm-artifacts
```

Install the plugin:

```bash
claude plugin install helix@llm-artifacts
```

## Pi

Install the skills:

```bash
pi install npm:@llm-artifacts/helix
```

**Statement:** Named after the Helix Nebula — raw material enters, structured artifacts emerge.

The Helix Nebula (NGC 7293) is a planetary nebula, the gas shell a dying Sun-like star shed, so the name is a loose metaphor, not a literal one. Nebulae in general are often called stellar nurseries, where gas collapses into stars, and that does fit "raw material in, structure out".

## Command Naming Convention

All commands follow a `<verb>-<noun>` pattern. The verb signals intent, the noun signals output — readable without opening docs.

## Commands

| Command                                                      | Description                                                                                  |
| ------------------------------------------------------------ | -------------------------------------------------------------------------------------------- |
| [`helix:review-code`](../../docs/helix/review-code.md)       | Run code review with parallel workers and confidence scoring                                 |
| [`helix:write-proposal`](../../docs/helix/write-proposal.md) | Write a proposal as a Helix proposal, Google design doc, Rust RFC or Basecamp Shape Up pitch |
