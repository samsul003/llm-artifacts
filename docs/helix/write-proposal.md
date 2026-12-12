# helix:write-proposal

## Overview

Creates one proposal document in `docs/_proposals/` from a format you pick. You answer a few questions, confirm, and the file is written. For a Helix proposal, you then go through your concepts one at a time and the command updates the file as you decide.

The command writes only the proposal file. It does not write code and does not commit.

---

## Formats

| Format         | Use when                                                          |
| -------------- | ----------------------------------------------------------------- |
| Helix proposal | You want to think a design through and record the decisions       |
| Design doc     | You need to explain a design, its alternatives and its risks      |
| RFC            | You want comments on a proposal before building it                |
| Shape Up pitch | The work has a fixed time budget and a scope that must be bounded |

Each format has a fixed template in `providers/claude/plugins/helix/templates/proposal/`. The command copies it and fills in the placeholders, so the structure is the same on every run.

---

## Walkthrough UI

```
Proposal
───────────────────────────────
What would you like to think through?
  > helix:write-proposal command

Which proposal format?
  [x] Helix proposal
  [ ] Design doc
  [ ] RFC
  [ ] Shape Up pitch

What do you want to achieve?
  > One command that writes a proposal in the format I pick

Ticket link or text? (or "none")
  > none

Open questions (one per question, recommended option first)
  ...

Topic:    helix:write-proposal command
Format:   Helix proposal
Sections: Context, Goals and non-goals, Concepts, Comparison, Open questions
Output:   docs/_proposals/2026-12-11-write-proposal-command.md

Proceed? [Y/n]
```

Nothing is written before you answer `Y`.

The other three formats are filled in completely at that point. A Helix proposal is created with a draft of each concept, then continues below.

---

## Output Format

Every proposal starts with this header:

```markdown
# {Title}

Author: {git config user.name}

Date: {YYYY-MM-DD}

Ticket: {ticket or N/A}

Format: {chosen format}
```

Then come the sections of the chosen format, in this order:

| Format         | Sections                                                                             |
| -------------- | ------------------------------------------------------------------------------------ |
| Helix proposal | Context, Goals and non-goals, Concepts, Comparison, Open questions                   |
| Design doc     | Context, Goals and non-goals, Design, Alternatives considered, Risks, Open questions |
| RFC            | Summary, Motivation, Detailed design, Drawbacks, Alternatives, Unresolved questions  |
| Shape Up pitch | Problem, Appetite, Solution, Rabbit holes, No-gos                                    |

A section with nothing to say contains `None.`. No section is dropped.

The file name is the date and the topic in lowercase with `-` between words, for example `docs/_proposals/2026-12-11-write-proposal-command.md`.

---

## Helix Proposal: Concepts

You name your concepts when the file is created. They get the IDs `C1`, `C2` and so on, in the order you list them. An ID never changes, and a concept added later gets the next free number.

Then, one concept at a time, the command shows only that concept and asks about how its parts connect, what it gives up and what can fail. It writes the answers into the file. Each concept ends up like this:

````markdown
### Concept - C1: One command with a format picker

One command asks which format to use and creates the proposal file from it.

Status: Accepted

**Diagram:**

```mermaid
flowchart LR
    U[User] -->|/helix:write-proposal| C[command]
    C -->|reads| T[template]
    C -->|writes| F[proposal file]
```

**Trade-offs:**

- Four templates to keep current.
````

**Status** is `Proposed`, `Accepted` or `Rejected`. If you drop a concept, it becomes `Rejected`.

**Diagram** is chosen for each concept, and you confirm it:

| Type              | Shows                                        |
| ----------------- | -------------------------------------------- |
| `flowchart`       | How the parts connect (default)              |
| `sequenceDiagram` | Who calls whom, in what order                |
| `erDiagram`       | What is stored and how it relates            |
| `classDiagram`    | Code types and how they depend on each other |

When you are done, you pick the concept to choose. The Comparison table gets one row per concept, with a Chosen column and a short reason. Every decision and open point is in the Open questions table, with the concept ID or `All`, and each question has an answer or says `Open`.

---

## Known Trade-offs

- Topic, context and answers exist only in the conversation until you confirm. Nothing is saved before that.
- Each concept takes several rounds of questions, so a proposal with many concepts takes longer and uses more tokens. There is no limit on concepts.
- Only the structure is the same on every run. The wording inside the placeholders depends on your answers.
- The command has not been run in a real session yet.
