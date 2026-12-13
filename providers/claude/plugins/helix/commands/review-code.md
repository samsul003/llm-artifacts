---
description: "Guided code review with configurable criteria, parallel workers, and confidence scoring"
argument-hint: "review [this repo / PR or MR #123 / local changes]"
disable-model-invocation: true
allowed-tools: Read Write Agent AskUserQuestion Bash(git remote get-url origin) Bash(git config user.name) Bash(git branch --show-current) Bash(git status --short) Bash(git diff *) Bash(git log *) Bash(git merge-base *) Bash(mkdir docs/_review-code) Bash(gh pr view *) Bash(gh pr diff *) Bash(glab mr view *) Bash(glab mr diff *)
---

## Agent Rules

- Only the user triggers `/helix:review-code` — never re-invoke the plugin
- Do not invoke any skill — follow these instructions directly
- Follow the output format in § 6 exactly — no deviations
- Agents launch only after the user answers `Y` to Proceed
- Use the host's term for a code-review request: `MR` on GitLab, `PR` on GitHub and Bitbucket. Every rule below that says PR applies to an MR on GitLab
- Only review lines changed in this change — discard everything else
- Only read diffs and post review comments
- Never post to PR without explicit user consent
- Code pushes are forbidden without explicit user consent
- Merging a PR is forbidden
- Closing a PR is forbidden

---

## Code Review Criteria

Use these criteria when reviewing. If `.claude/code-review.md` exists in the repo root, include its rules alongside — never instead of — these defaults.

| Focus area          | What agents look for                                                                                                                                                                                                                                                                                    |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Correctness         | null/undefined access, off-by-one, wrong conditionals, unhandled edge cases, missing try/catch, unhandled promise rejections, swallowed errors, `any` escapes, unsafe casts, missing null checks                                                                                                        |
| Test coverage       | untested branches, missing assertions, missing coverage of changed logic, tests asserting implementation over behaviour                                                                                                                                                                                 |
| Design & principles | SRP violations, DRY (reuse existing code), tight coupling, leaky abstractions, codebase pattern deviations, nested ternaries, OOP (broken encapsulation, mutable shared state, god classes), FP (side effects in pure functions, mutating arguments), breaking API contracts, missing deprecation paths |
| Performance         | unnecessary loops, repeated expensive calls, N+1 queries, missing memoisation, blocking operations, TOCTOU bugs, shared mutable state across async boundaries                                                                                                                                           |
| Security            | injection, hardcoded secrets, exposed credentials, missing input validation, missing auth checks, unsafe deserialization, insecure dependencies                                                                                                                                                         |
| a11y                | missing ARIA labels, non-keyboard-navigable elements, missing alt text, insufficient color contrast                                                                                                                                                                                                     |

---

## Execution Flow

### 1. Detect git host

Run `git remote get-url origin` and infer the host:

- GitHub → `gh`
- GitLab → check for `glab` CLI first; if not installed, check for a GitLab MCP server; use whichever is available
- Bitbucket → REST API

If no remote is configured, proceed in local-only mode — skip PR-related options and do not attempt to post findings. If a remote is detected but the user is not authenticated, stop and show: `Not authenticated with <host>. Please authenticate and try again.`

Run `git config user.name` to get the reviewer name for the output file.

Check for `.claude/code-review.md` in the repo root. If found, read it and:

- Include its rules in the instructions of agents whose criteria the user selects in step 2
- Check for a `critical-paths:` block listing high-criticality file paths or directories. If present, instruct agents to bump severity one level (up to Critical) for any finding whose file matches a listed path.

### 2. Interactive walkthrough

Use `AskUserQuestion`. Each question requires a `header` field (max 12 chars):

**Call 1** (3 questions):

- header: `Target` — What would you like to review? (options: An open PR or MR, using the host's term / Local changes / Branch diff)
- header: `Threshold` — Confidence threshold? (options: 50 — balanced / 75 — strict / 90 — very strict)
- header: `Output` — Review output? (options: Save & await approval / Save & post automatically) — omit if no remote, default to Save & await approval

If "An open PR" was selected, ask the user to type the number directly: `Which PR number?` (`Which MR number?` on GitLab) — do not use AskUserQuestion for this, accept free-text input.

**Call 2** (criteria, multiSelect: true):

- header: `Criteria` — Which criteria? (options: All / Correctness + Tests / Design & Perf / Security + a11y)

**Call 3** (confirm):

- header: `Proceed` — Show the choices in one line (target, threshold, output, criteria) and ask: Proceed? (options: Y / N). On `N`, stop and do not launch any agent.

Do not ask for any of these again after proceeding.

### 3. Run worker agents

If the user selected `All`, treat all criteria as active. Otherwise use only the selected criteria.

Launch worker agents #1–3 in parallel based on active criteria:

| Agent          | Focus areas                                                               |
| -------------- | ------------------------------------------------------------------------- |
| Worker #1      | Correctness + Test coverage                                               |
| Worker #2      | Design & principles + Performance                                         |
| Worker #3      | Security + a11y                                                           |
| Coordinator #4 | Cross-finding correlation, escalation, deduplication (runs after workers) |

If one area in a pair is inactive, the paired worker reviews the remaining area only. If both areas in a pair are inactive, skip that worker entirely.

Each worker must, before reporting a finding:

- Read the exact lines referenced — no pattern-matching without reading the code
- Trace the full call chain relevant to the concern within the diff
- If the chain cannot be completed from the diff alone, assign confidence Possible (2) or lower

Wait for all active workers to complete before proceeding.

### 4. Coordinate findings

Spawn coordinator #4 as a separate agent with all findings from workers #1–3 passed as input. The coordinator does not read the diff — findings only.

- Merge findings referring to the same issue — take the highest severity and confidence of the group
- Lower confidence on contradicting findings
- For cross-worker patterns indicating a higher-severity issue: send a targeted re-verification prompt to the relevant worker(s). Workers re-examine only that concern in the diff. Each finding may be escalated once — accept the result as final.

Coordinator output is the final finding list. Discard worker findings.

### 5. Score results

Score each result on two axes — **Severity** and **Confidence**.

**Severity** (impact if real):

| Severity     | Criteria                                                       |
| ------------ | -------------------------------------------------------------- |
| Critical (4) | Data loss, security breach, crash in production path           |
| High (3)     | Incorrect behaviour in common path, auth bypass, data exposure |
| Medium (2)   | Incorrect behaviour in edge case, performance degradation      |
| Low (1)      | Style, maintainability, minor inefficiency                     |

**Confidence** (certainty the issue exists) — you must cite the required evidence before assigning:

| Confidence      | Criteria                                                                      | Required evidence                                                             |
| --------------- | ----------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| Certain (4)     | Specific file + line + full evidence chain, reproducible with no assumptions  | File path + line + exact trigger condition + why no existing code prevents it |
| Probable (3)    | Specific file + line identified, one assumption required                      | File path + line + the one assumption being made                              |
| Possible (2)    | Pattern matched, no full trace, could be false positive                       | Pattern matched + why a false positive is plausible                           |
| Speculative (1) | Heuristic match only, no specific location, requires context outside the diff | Heuristic matched — no location required                                      |

Do not assign a confidence level if you cannot satisfy its required evidence.

**Score:** `(severity × confidence) / 16 × 100`

Results scoring below the user's threshold go into a `## Dropped Findings (score < <user's threshold> threshold)` section at the bottom of the output file. One exception:

- Always surface **Critical** severity findings regardless of score. Flag them with `⚠ Low Confidence` in the output so the reviewer knows manual verification is required.

### 6. Record results

**Output file**

- Saved to `docs/_review-code/<branch-name>.md` — replace every `/` in the branch name with `-`; if no branch name, use the review target as the filename (e.g. `local-changes`, `branch-diff`)
- Ordered by severity (Critical first)
- Check if `docs/_review-code/` exists before creating it — only run `mkdir` if it does not
- `docs/_*/` is already in `.gitignore` — do not append anything
- Re-runs append to the same file; duplicates skipped by Topic
- If no results pass the threshold, file is saved with `No results above confidence threshold (<user's threshold>).`

**Output format**

The output file must follow this structure exactly — one field per line, no collapsing fields onto a single line, no extra paragraphs:

```markdown
# Code Review — <branch-name>

Reviewer: <git config user.name>

Date: <YYYY-MM-DD>

Ticket: <ticket id taken from the branch name or the PR / MR title, or N/A>

PR: <PR number or N/A> (label this field `MR` on GitLab)

---

**Topic:** Topic headline

**Severity:** Critical / High / Medium / Low

**File:** src/auth/token.ts:42

**Concern:** exact file paths, line numbers, type signatures, the trigger condition, and why existing code does not prevent it — no hedging, no "could potentially", no summaries

**Suggestion:** one concrete action with a code reference — include a code block where it aids clarity; code blocks must show only the relevant diff lines, not entire functions or files

## Dropped Findings (score < <user's threshold> threshold)

<finding blocks in the same format — omit this section if nothing was dropped>
```

Repeat the finding block (from `**Topic:**` to `**Suggestion:**`) for each finding, separated by a blank line. Do not add any other fields, paragraphs, or notes outside this structure.

### 7. Save & post results

Save the output file immediately — the user already consented at `Proceed`. Then act on the output option selected in the walkthrough:

- Save & await approval: print the file path and stop. Post only when the user explicitly asks.
- Save & post automatically: post each result as an inline PR comment (MR comment on GitLab) immediately after saving.
- When posting: use the value of the `**Topic:**` field as the comment heading (e.g. `**Topic:** Null check missing on user.id` → heading `Null check missing on user.id`). Post all remaining fields (`**Severity:**`, `**File:**`, `**Concern:**`, `**Suggestion:**`) verbatim beneath it — do not remove or rename any field label.
