# 0001 — Repo Structure and Distribution

## Table of Contents

- [Status](#status)
- [Context](#context)
- [Decisions](#decisions)
- [Consequences](#consequences)

---

## Status

Partially superseded by [0002 — Provider Directory Structure](0002-provider-directory-structure.md) (decision #4)

## Context

A dedicated repo was needed to host LLM tooling — plugins, skills, and future tooling for other providers — in a way that is distributable, installable without manual file copying, and transparent enough for others to verify before installing.

## Decisions

| #   | Decision                                                        | Status   | Reason                                                                                                               |
| --- | --------------------------------------------------------------- | -------- | -------------------------------------------------------------------------------------------------------------------- |
| 1   | Host on GitHub                                                  | Accepted | Claude Code has native GitHub marketplace support — consumers register with one command, no cloning needed           |
| 2   | Host on GitLab (private)                                        | Rejected | Requires consumers to clone the repo and register a local path manually — too much friction                          |
| 3   | Host on GitLab (public)                                         | Rejected | Same friction as private GitLab; no native marketplace support in Claude Code                                        |
| 4   | Provider-namespaced structure (`claude/`, `openai/`, `gemini/`) | Accepted | Tooling is provider-specific; namespacing now avoids restructuring when a second provider is added                   |
| 5   | Type-namespaced structure (`plugins/`, `skills/`)               | Rejected | Does not scale to multiple providers; mixes Claude-specific tooling with future provider tooling                     |
| 6   | Package skills as plugins                                       | Accepted | Standalone skills have no distribution mechanism in Claude Code; plugins are installable via `claude plugin install` |
| 7   | Standalone skills directory                                     | Rejected | No install mechanism — consumers would have to copy files manually into `~/.claude/skills/`                          |

## Consequences

- Two commands to install any plugin — register the marketplace once, then `claude plugin install <name>@llm-artifacts`
- New provider tooling goes in a new top-level directory
