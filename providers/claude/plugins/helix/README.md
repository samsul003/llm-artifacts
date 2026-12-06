# helix

```
/plugin install helix@llm-artifacts
```

A Claude Code plugin for agentic dev workflows — code review, brainstorming, planning, specs, ADRs, and tickets.

Named after the Helix Nebula — raw material enters, structured artifacts emerge.

## Command Naming Convention

All commands follow a `<verb>-<noun>` pattern. The verb signals intent, the noun signals output — readable without opening docs.

## Commands

| Command                                    | Description                                                  |
| ------------------------------------------ | ------------------------------------------------------------ |
| [`helix:review-code`](docs/review-code.md) | Run code review with parallel workers and confidence scoring |
