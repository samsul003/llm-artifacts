# helix:write-proposal

## Overview

Creates one proposal document in `docs/_proposals/` from a format you pick. You give the topic, the goals and the non-goals, confirm, and the file is written. For a Helix proposal, the command then proposes 3 to 4 concepts for you to confirm, and you go through them one at a time while the command updates the file as you decide.

The command writes only the proposal file, does not write code and does not commit. To check that a claim is accurate or that a planned tool works as intended, it may run small checks on a copy outside the repo, remove the copy afterwards, and record in the proposal what it ran and what it showed.

---

## Formats

| Format                  | Use when                                                                      |
| ----------------------- | ----------------------------------------------------------------------------- |
| Helix proposal          | You want to think a design through and record the decisions                   |
| Google design doc       | You need to explain a design, its alternatives and its cross-cutting concerns |
| Rust RFC                | You want comments on a proposal before building it                            |
| Basecamp Shape Up pitch | The work has a fixed time budget and a scope that must be bounded             |

Each format has a fixed template in `packages/skills/helix/skills/write-proposal/templates/`. The command copies it and fills in the placeholders, so the structure is the same on every run.

---

## Walkthrough UI

```
Proposal
───────────────────────────────
Hey {git config user.name}, what would you like to think through?
  > helix:write-proposal command

Which proposal format?
  1. Helix proposal
  2. Google design doc
  3. Rust RFC
  4. Basecamp Shape Up pitch
  > 1

What must be true when the work is done?
  > One command that writes a proposal in the format I pick

What is left out?
  > None

Source: link, path or text? (or "none")
  > none

Topic:    helix:write-proposal command
Format:   Helix proposal
Sections: Context, Status quo, Goals and non-goals, Concepts, Comparison, Open questions
Output:   docs/_proposals/2026-12-11-write-proposal-command.md

Proceed? [Y/n]
```

Nothing is written before you answer `Y`.

The file is written right after, with the context, the goals and the non-goals filled in. A Helix proposal gets 3 to 4 concepts that the command proposes from the topic, for you to confirm, then continues below. The other three formats ask the questions their template still needs and fill in every section.

---

## Output Format

The Google design doc, Rust RFC and Basecamp Shape Up pitch keep their original format and have no extra header. The Rust RFC starts with its front matter (`Feature Name`, `Start Date`, `RFC PR`, `Rust Issue`). The command sets `Feature Name` from the topic and `Start Date` to today's date.

A Helix proposal starts with this header:

```markdown
# {Title}

**Author:** {git config user.name} ● **Date:** {YYYY-MM-DD} ● **Source:** {link, path or text}
```

Then come the sections of the chosen format, in this order:

| Format                  | Sections                                                                                                                                                                |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Helix proposal          | Context, Status quo, Goals and non-goals, Concepts, Comparison, Open questions                                                                                          |
| Google design doc       | Context and scope, Goals and non-goals, Design, Alternatives considered, Cross-cutting concerns                                                                         |
| Rust RFC                | Summary, Motivation, Guide-level explanation, Reference-level explanation, Drawbacks, Rationale and alternatives, Prior art, Unresolved questions, Future possibilities |
| Basecamp Shape Up pitch | Problem, Appetite, Solution, Rabbit holes, No-gos                                                                                                                       |

A section with nothing to say contains `None.`. No section is dropped.

The file name is the date and the topic in lowercase with `-` between words, for example `docs/_proposals/2026-12-11-write-proposal-command.md`.

---

## Helix Proposal: Concepts

The command proposes 3 to 4 concepts from the topic when it writes the file, and you confirm, rename, add or drop them. The concepts get the IDs `C1`, `C2` and so on, in the order the command writes them. An ID never changes, and a concept added later gets the next free number.

Then, one concept at a time, the command shows only that concept, asks whether it changes a goal or a non-goal, and walks a scenario through it: what goes in, what comes out, how the parts interact and what can fail. The command asks whether you want a diagram, writes the answers and the diagram into the file, then writes the trade-offs itself and gives you the file path, so you can check the concept in the file and report anything it got wrong. Each concept ends up like this:

````markdown
**Concept - C1: One command with a format picker**

One command asks which format to use and creates the proposal file from it.

**Status:** Accepted ● **Effort:** M ● **Approved by:** Samsul Arefin and Claude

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

**Effort** is a T-shirt size for how much work the concept takes to implement, relative to the other concepts: `XS`, `S`, `M`, `L` or `XL`. The value is `Unknown` until you and the command agree on a size.

**Approved by** says who approved the concept, or `None`. The command sets it only when you and it agree the concept is correct. A concept with `None` is not offered when you choose one.

**Diagram** is optional. The command asks whether you want one for each concept. If not, the concept gets `None.`. If yes, the type is chosen for each concept, and you confirm it:

| Type              | Shows                                        |
| ----------------- | -------------------------------------------- |
| `sequenceDiagram` | Who calls whom, in what order (default)      |
| `flowchart`       | How the parts connect                        |
| `erDiagram`       | What is stored and how it relates            |
| `classDiagram`    | Code types and how they depend on each other |

When you are done, you pick the concept to choose. The Comparison table gets one row per concept, with a Chosen column and a short reason. Every decision and open point is in the Open questions table, with the concept ID or `All`, and each question has an answer or says `Open`.

---

## Known Trade-offs

- The topic, the goals and the non-goals exist only in the conversation until you answer `Y` to Proceed. Nothing is saved before that.
- Each concept takes several rounds of questions, so a proposal with many concepts takes longer and uses more tokens. There is no limit on concepts.
- Only the structure is the same on every run. The wording inside the placeholders depends on your answers.
- Only the Helix proposal format has been run in a real session. The other three formats have not.
