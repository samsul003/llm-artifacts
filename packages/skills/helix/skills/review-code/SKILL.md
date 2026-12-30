---
name: review-code
description: "Guided code review with configurable criteria, parallel passes, and confidence scoring"
argument-hint: "review [this repo / PR or MR #123 / local changes]"
allowed-tools: Read Write Agent Bash(git remote get-url origin) Bash(git config user.name) Bash(date +%F) Bash(git branch --show-current) Bash(git status --short) Bash(git diff *) Bash(git log *) Bash(git merge-base *) Bash(mkdir docs/_review-code) Bash(gh pr view *) Bash(gh pr diff *) Bash(glab mr view *) Bash(glab mr diff *) Bash(gh pr comment *) Bash(glab mr note *)
---

## Agent Rules

- Do not invoke any skill — follow these instructions directly
- Follow the output format in the Record results step exactly
- Use the host's term for a code-review request: `MR` on GitLab, `PR` on GitHub. Every rule below that says PR applies to an MR on GitLab
- Only review lines changed in the diff — discard everything else
- Only read diffs and post review comments
- Post to the PR only when the user chose "Save & post automatically" or asks you to post later
- Never push code, merge a PR or close a PR

---

## Execution Flow

### 1. Detect git host

Tools: Bash (`git remote get-url origin`, `git config user.name`, `date +%F`, `git branch --show-current`), Read (`.agents/code-review.md`).

Run `git remote get-url origin` and infer the host:

- GitHub → `gh`
- GitLab → `glab`

If no remote is configured, the host is neither GitHub nor GitLab, or `glab` is not installed on GitLab, proceed in local-only mode — skip PR-related options, do not attempt to post findings, and tell the user why. If a remote is detected but the user is not authenticated, stop and show: `Not authenticated with <host>. Please authenticate and try again.`

Run `git config user.name` for the reviewer name, `date +%F` for today's date and `git branch --show-current` for the branch name. Never write a date from memory.

Check for `.agents/code-review.md` in the repo root. If found, read it and:

- Give its rules to every pass, in addition to the criteria in step 3
- If it has a `critical-paths:` block, tell the passes to raise severity one level (up to Critical) for a finding in a listed file or directory

### 2. Interactive walkthrough

Tools: none.

Ask one question at a time and wait for the answer. Show a list as numbered options, so the user answers with a number. Ask a two-way question as Y/N.

1. Target: "What would you like to review?" 1. Local changes 2. Branch diff 3. An open PR, or MR on GitLab. In local-only mode, leave out option 3.
2. If the user chose 3: ask `Which PR number?` (`Which MR number?` on GitLab) and accept free text.
3. Threshold: "Confidence threshold?" 1. 50 — balanced 2. 75 — strict 3. 90 — very strict.
4. Output: in local-only mode, do not ask this question and use "Save & await approval". Otherwise ask: "Post the results automatically after saving? Y/N". Y means "Save & post automatically", and N means "Save & await approval".
5. Criteria: "Which criteria?" 1. All 2. Correctness + Test coverage 3. Design & principles + Performance 4. Security + a11y. Accept one or more numbers, such as `2,4`.
6. Confirm: Show the choices in one line (target, threshold, output, criteria) and ask "Proceed? Y/N". On `N`, stop. On `Y`, do not ask any of these again.

### 3. Run the review passes

Tools: Bash (`git diff HEAD`, `git status --short`, `git diff main...HEAD`, `gh pr diff <number>`, `glab mr diff <number>`, `gh pr view <number>`, `glab mr view <number>`), Read.

**Get the diff**

Run the command for the target the user chose, and review only its output:

- Local changes: `git diff HEAD`. Run `git status --short` too, and read each untracked file as an added file.
- Branch diff: `git diff main...HEAD`.
- An open PR: `gh pr diff <number>` on GitHub, `glab mr diff <number>` on GitLab. For the ticket id, run `gh pr view <number>` (`glab mr view <number>` on GitLab) and read the title.

If the diff is empty, stop and tell the user there is nothing to review.

**Run the passes**

The active criteria are all of them when the user chose `All`, otherwise the selected ones. Run passes #1–3 for them, in parallel when your tool has sub-agents.

| Pass    | Focus areas                       |
| ------- | --------------------------------- |
| Pass #1 | Correctness + Test coverage       |
| Pass #2 | Design & principles + Performance |
| Pass #3 | Security + a11y                   |

Skip a pass when both of its areas are inactive. When only one is inactive, the pass reviews the other area only.

Each pass looks for these in its areas:

- **Correctness**: null/undefined access, off-by-one, wrong conditionals, unhandled edge cases, missing try/catch, unhandled promise rejections, swallowed errors, `any` escapes, unsafe casts, missing null checks
- **Test coverage**: untested branches, missing assertions, missing coverage of changed logic, tests asserting implementation over behaviour
- **Design & principles**: SRP violations, DRY (reuse existing code), tight coupling, leaky abstractions, codebase pattern deviations, nested ternaries, OOP (broken encapsulation, mutable shared state, god classes), FP (side effects in pure functions, mutating arguments), breaking API contracts, missing deprecation paths
- **Performance**: unnecessary loops, repeated expensive calls, N+1 queries, missing memoisation, blocking operations, TOCTOU bugs, shared mutable state across async boundaries
- **Security**: injection, hardcoded secrets, exposed credentials, missing input validation, missing auth checks, unsafe deserialization, insecure dependencies
- **a11y**: missing ARIA labels, non-keyboard-navigable elements, missing alt text, insufficient color contrast

Each pass must, before reporting a finding:

- Read the exact lines referenced — no pattern-matching without reading the code
- Trace the full call chain relevant to the concern within the diff
- If the chain cannot be completed from the diff alone, assign confidence Possible (2) or lower

Finish all active passes before proceeding.

### 4. Coordinate findings

Tools: none.

Take all findings from passes #1–3 as input. Do not re-read the whole diff in this step — work from the findings, and look only at the lines of a concern you re-check.

- Merge findings referring to the same issue, or to the same file and line — take the highest severity and confidence of the group
- Keep one file and line per finding. A concern in two files becomes two findings
- Lower confidence on contradicting findings
- For cross-pass patterns indicating a higher-severity issue: re-check only that concern in the diff. Each finding may be escalated once — accept the result as final.

The result of this step is the final finding list. Discard the pass findings.

### 5. Score results

Tools: none.

Score each finding on two axes — **Severity** and **Confidence**.

**Severity** (impact if real):

- Critical (4): data loss, security breach, crash in production path
- High (3): incorrect behaviour in common path, auth bypass, data exposure
- Medium (2): incorrect behaviour in edge case, performance degradation
- Low (1): style, maintainability, minor inefficiency

**Confidence** (certainty the issue exists) — you must cite the required evidence before assigning:

- Certain (4): file + line + full evidence chain, no assumptions. Evidence: file path, line, exact trigger condition, why no existing code prevents it
- Probable (3): file + line, one assumption. Evidence: file path, line, the one assumption
- Possible (2): pattern matched, no full trace, could be a false positive. Evidence: the pattern and why a false positive is plausible
- Speculative (1): heuristic match only, no location, needs context outside the diff. Evidence: the heuristic matched

**Score:** read it from this table, with the severity in the row and the confidence in the column.

| Severity     | Speculative (1) | Possible (2) | Probable (3) | Certain (4) |
| ------------ | --------------- | ------------ | ------------ | ----------- |
| Low (1)      | 6.25            | 12.5         | 18.75        | 25          |
| Medium (2)   | 12.5            | 25           | 37.5         | 50          |
| High (3)     | 18.75           | 37.5         | 56.25        | 75          |
| Critical (4) | 25              | 50           | 75           | 100         |

Compare each score with the user's threshold. A finding scoring below it goes into a `## Dropped Findings (score < <user's threshold> threshold)` section at the bottom of the output file. Write the section only when a finding is dropped. One exception:

- Always surface **Critical** severity findings regardless of score. Flag them with `⚠ Low Confidence` in the output so the reviewer knows manual verification is required.

### 6. Record results

Tools: Bash (`mkdir docs/_review-code`), Read (to check whether the file exists), Write.

**Output file**

- Write the file in this step, to `docs/_review-code/<name>-<YYYY-MM-DD>.md`. Make `<name>` the branch name with every `/` replaced by `-`. When there is no branch name, use `local-changes` or `branch-diff`, whichever is the review target
- Order the findings by severity: all Critical, then all High, then all Medium, then all Low. The Dropped Findings section comes last
- Run `mkdir docs/_review-code` only if the folder does not exist
- `docs/_*/` is already in `.gitignore` — do not append anything
- If a file with that name already exists, add `-2` before `.md`, then `-3`, and so on. Never overwrite a file
- If no findings pass the threshold, write the file with `No results above confidence threshold (<user's threshold>).`

**Output format**

The output file must follow this structure exactly, with one field per line:

```markdown
# Code Review — <branch-name>

Reviewer: <git config user.name>

Date: <YYYY-MM-DD>

Ticket: <ticket id taken from the branch name or the PR / MR title, or N/A>

PR: <PR number or N/A>

---

**Topic:** Topic headline

**Severity:** Critical / High / Medium / Low

**File:** src/auth/token.ts:42

**Concern:** exact file paths, line numbers, type signatures, the trigger condition, and why existing code does not prevent it. Use none of the words "could", "might", "may", "potentially" or "possibly". Write "`x` throws when `y` is undefined", not "`x` could potentially throw"

**Suggestion:** one concrete action with a code reference — include a code block where it aids clarity; code blocks must show only the relevant diff lines, not entire functions or files

## Dropped Findings (score < <user's threshold> threshold)

<finding blocks in the same format — omit this section if nothing was dropped>
```

Repeat the finding block (from `**Topic:**` to `**Suggestion:**`) for each finding, separated by a blank line. Do not add any other fields, paragraphs, or notes outside this structure. On GitLab, write `MR:` instead of `PR:`. Do not copy any text in angle brackets or any note into the file: replace it with the real value.

### 7. Save & post results

Tools: Bash (`gh pr comment`, `glab mr note`), only when posting.

The output file is already written. Act on the output option selected in the walkthrough:

- Save & await approval: print the file path and stop.
- Save & post automatically: immediately after saving, post each finding as one comment. On GitHub run `gh pr comment <number> --body "<comment>"`. On GitLab run `glab mr note <number> --message "<comment>"`.
- When posting: use the value of the `**Topic:**` field as the comment heading. Post all remaining fields (`**Severity:**`, `**File:**`, `**Concern:**`, `**Suggestion:**`) verbatim beneath it — do not remove or rename any field label.
