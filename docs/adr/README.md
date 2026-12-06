# Architecture Decision Records

## Rules

- **Never modify an existing ADR.** Once accepted, an ADR is immutable — it is a historical record of a decision made at a point in time.
- To reverse or supersede a decision, create a new ADR that references the old one and marks it as superseded.
- To record a new decision, create a new numbered file: `NNNN-short-title.md`.
- **Status values**: `Proposed`, `Accepted`, `Rejected`, `Superseded by [NNNN]`.

## ADR templates

| Template          | Sections                                                                                                            | Fits                                             |
| ----------------- | ------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------ |
| Nygard (original) | Title, Status, Context, Decision, Consequences                                                                      | short records with one decision                  |
| MADR              | Context and Problem Statement, Decision Drivers, Considered Options, Decision Outcome, Pros and Cons of the Options | decisions that compare several options in detail |
| Y-statement       | one sentence: in the context of X, facing Y, we decided Z, to achieve Q, accepting D                                | very small decisions                             |

## Template we use

We use the Nygard template with three changes:

- The Decision section is called `Decisions` and holds a table, because one ADR often records several decisions.
- A Table of Contents follows the title.
- The title is numbered: `# NNNN — Short title`.

Sections, in this order:

1. Table of Contents
2. Status
3. Context
4. Decisions (table: `#`, Decision, Status, Reason)
5. Consequences

Each decision in the table has its own Status, so one ADR can accept some decisions and reject others. Rejected alternatives are listed in Context with the reason they were rejected.
