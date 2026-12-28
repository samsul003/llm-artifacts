# helix:review-code

## Overview

Runs parallel review agents across configurable criteria, scores each finding on two axes, and filters out low-signal results before saving or posting.

---

## Output Format

```markdown
# Code Review — feature/my-branch

Reviewer: <git config user.name>

Date: 2026-12-03

Ticket: N/A

PR: N/A

---

**Topic:** Topic headline

**Severity:** Critical

**File:** src/auth/token.ts:42

**Concern:** ...

**Suggestion:** ...

## Dropped Findings (score < 50 threshold)

(finding blocks in the same format — omitted when nothing was dropped)
```

The output file name is the branch name with every `/` replaced by `-`, then the date, for example `docs/_review-code/feature-my-branch-2026-12-28.md`. A re-run writes a new file.

---

## Walkthrough UI

```
Code Review
───────────────────────────────
Repository:   my-app (GitHub)

What would you like to review?
  1. Local changes      (staged + unstaged)
  2. Branch diff        (vs. main)
  3. An open PR         (left out in local-only mode)
  > 1

  (if 3: free-text follow-up asks for the PR / MR number)

Confidence threshold?
  1. 50 — balanced, filters speculative findings
  2. 75 — strict, near-certain and high-impact only
  3. 90 — very strict, near-certain only
  > 1

Post the results automatically after saving? [y/N]   (skipped in local-only mode)
  > n

Which criteria? (one or more numbers, such as 2,4)
  1. All
  2. Correctness + Test coverage
  3. Design & principles + Performance
  4. Security + a11y
  > 1

Proceed? [Y/n]
```

The walkthrough uses the host's term: MR on GitLab, PR on GitHub. Any other host, or GitLab without `glab`, runs in local-only mode.

---

## Review Criteria

Each pass looks for these in its areas. The rules in `.agents/code-review.md`, when the file exists, come in addition to these, never instead of them.

| Focus area          | What passes look for                                                                                                                                                                                                                                                                                    |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Correctness         | null/undefined access, off-by-one, wrong conditionals, unhandled edge cases, missing try/catch, unhandled promise rejections, swallowed errors, `any` escapes, unsafe casts, missing null checks                                                                                                        |
| Test coverage       | untested branches, missing assertions, missing coverage of changed logic, tests asserting implementation over behaviour                                                                                                                                                                                 |
| Design & principles | SRP violations, DRY (reuse existing code), tight coupling, leaky abstractions, codebase pattern deviations, nested ternaries, OOP (broken encapsulation, mutable shared state, god classes), FP (side effects in pure functions, mutating arguments), breaking API contracts, missing deprecation paths |
| Performance         | unnecessary loops, repeated expensive calls, N+1 queries, missing memoisation, blocking operations, TOCTOU bugs, shared mutable state across async boundaries                                                                                                                                           |
| Security            | injection, hardcoded secrets, exposed credentials, missing input validation, missing auth checks, unsafe deserialization, insecure dependencies                                                                                                                                                         |
| a11y                | missing ARIA labels, non-keyboard-navigable elements, missing alt text, insufficient color contrast                                                                                                                                                                                                     |

---

## Scoring Model

Each finding is scored on two independent axes: **Severity** and **Confidence**.

```
Score = (Severity × Confidence) / 16 × 100
```

The denominator `16` is the maximum possible product (4 × 4), normalizing the result to a 0–100 percentage. Findings below the user's threshold (default: 50) are discarded.

### Severity (impact if real)

| Level    | Value | Criteria                                                       |
| -------- | ----- | -------------------------------------------------------------- |
| Critical | 4     | Data loss, security breach, crash in production path           |
| High     | 3     | Incorrect behaviour in common path, auth bypass, data exposure |
| Medium   | 2     | Incorrect behaviour in edge case, performance degradation      |
| Low      | 1     | Style, maintainability, minor inefficiency                     |

### Confidence (certainty the issue exists)

| Level       | Value | Criteria                                                                      |
| ----------- | ----- | ----------------------------------------------------------------------------- |
| Certain     | 4     | Specific file + line + full evidence chain, reproducible with no assumptions  |
| Probable    | 3     | Specific file + line identified, one assumption required                      |
| Possible    | 2     | Pattern matched, no full trace, could be a false positive                     |
| Speculative | 1     | Heuristic match only, no specific location, requires context outside the diff |

---

## Methodology Lineage

The model is a **2-axis likelihood × impact matrix**, closest in structure to ISO 31000.

| Property         | FMEA RPN                        | ISO 31000 Matrix   | This artifact        |
| ---------------- | ------------------------------- | ------------------ | -------------------- |
| Axes             | Severity, Occurrence, Detection | Likelihood, Impact | Severity, Confidence |
| Axis count       | 3                               | 2                  | 2                    |
| Scale            | 1–10 each                       | 1–5 each           | 1–4 each             |
| Output range     | 1–1,000                         | 1–25               | 0–100%               |
| Threshold filter | None                            | Zone-based         | Yes (default 50%)    |

### Why Confidence instead of Occurrence or Detection?

Classic FMEA uses **Occurrence** (how often the failure happens) and **Detection** (how likely it is to be caught). Both require operational data — failure rates, monitoring coverage — which don't exist during static code review.

**Confidence** replaces both: it captures the reviewer's certainty that a finding is real based solely on evidence in the diff. A speculative hunch about a catastrophic bug scores low and gets suppressed. A well-evidenced medium-severity issue may survive. This matches how experienced code reviewers reason.

---

## Threshold Design

The default threshold of **50** requires a minimum combination such as:

| Severity                    | Confidence | Score                     |
| --------------------------- | ---------- | ------------------------- |
| Critical (4) × Certain (4)  | 16/16      | 100 — passes              |
| Critical (4) × Probable (3) | 12/16      | 75 — passes               |
| Critical (4) × Possible (2) | 8/16       | 50 — passes (at boundary) |
| High (3) × Certain (4)      | 12/16      | 75 — passes               |
| High (3) × Probable (3)     | 9/16       | 56 — passes               |
| Medium (2) × Certain (4)    | 8/16       | 50 — passes (at boundary) |
| Medium (2) × Probable (3)   | 6/16       | 37 — suppressed           |
| Low (1) × Certain (4)       | 4/16       | 25 — suppressed           |

At the default threshold of 50, High and Medium findings with reasonable confidence surface. Speculative and low-confidence findings are suppressed.

The threshold is user-configurable per run — lower it to widen the net, raise it to tighten signal.

### Severity floor

A Critical+Speculative finding scores 25 — below the default threshold. To prevent silent drops, Critical findings always bypass the threshold and are surfaced flagged as `⚠ Low Confidence`. High/Medium/Low findings remain gated by the threshold.

---

## Agent Architecture

| Agent          | Role                                                                      |
| -------------- | ------------------------------------------------------------------------- |
| Worker #1      | Correctness + Test coverage                                               |
| Worker #2      | Design & principles + Performance                                         |
| Worker #3      | Security + a11y                                                           |
| Coordinator #4 | Cross-finding correlation, escalation, deduplication (runs after workers) |

Workers #1–3 run in parallel. If one criterion in a pair is deselected, the worker reviews the remaining criterion only. If both are deselected, the worker is skipped entirely.

Coordinator #4 receives all worker findings and produces the final deduplicated list. For cross-worker patterns indicating a higher-severity issue, the coordinator sends a targeted re-verification prompt to the relevant worker(s). Each finding may be escalated once only.

---

## Known Tradeoffs

- **Confidence is subjective** — workers estimate confidence from diff evidence alone. The same issue may score differently across runs depending on how much context is in the diff.
  - _Mitigation:_ Workers must cite mandatory evidence before assigning a confidence level — see the Confidence table in the scoring model.
- **Severity is static** — severity doesn't account for file context (e.g. a Medium issue in an auth path vs. a utility function).
  - _Mitigation:_ Repo owners declare high-criticality paths in `.claude/code-review.md` via a `critical-paths:` block; workers bump severity one level for matching files.
- **Cross-finding correlation is limited to coordinator reasoning** — the coordinator reasons from summaries only; it cannot re-examine the full diff independently.
  - _Mitigation:_ Coordinator can trigger one re-verification pass per finding against the relevant worker(s).
