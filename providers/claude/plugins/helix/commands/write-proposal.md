---
description: "Write a proposal document in a chosen format: Helix proposal, design doc, RFC, or Shape Up pitch"
argument-hint: "proposal [topic / ticket / path to notes]"
disable-model-invocation: true
allowed-tools: Read Write AskUserQuestion Bash(git config user.name)
---

## Agent Rules

- Write only the proposal file. Do not write code, do not edit other files, do not commit
- Use plain words and exact code names (functions, files, tags, log messages). No filler

---

## Formatting Rules

Apply these to every file you write:

- Keep every blank line of the template.
- Write each text placeholder as one paragraph on a single line.
- Write one list item or table row for each item, one per line. Put table rows on consecutive lines, with no blank line between them.
- Write one Concept block per concept. A concept's ID is `C` and a number. Assign the numbers in step 6, in the order the user listed the concepts. A concept added later gets the next unused number. Never reuse or change an ID.
- In tables, write a concept's ID as it is in its heading. The Open questions table also accepts `All`.
- Don't copy an HTML comment from the template.

---

## Formats

| Format         | Use when                                                          | Template                                                     |
| -------------- | ----------------------------------------------------------------- | ------------------------------------------------------------ |
| Helix proposal | You want to think a design through and record the decisions       | `${CLAUDE_PLUGIN_ROOT}/templates/proposal/helix-proposal.md` |
| Design doc     | You need to explain a design, its alternatives and its risks      | `${CLAUDE_PLUGIN_ROOT}/templates/proposal/design-doc.md`     |
| RFC            | You want comments on a proposal before building it                | `${CLAUDE_PLUGIN_ROOT}/templates/proposal/rfc.md`            |
| Shape Up pitch | The work has a fixed time budget and a scope that must be bounded | `${CLAUDE_PLUGIN_ROOT}/templates/proposal/shape-up-pitch.md` |

---

## Execution Flow

### 1. Topic

1. Set the topic from the command argument.
2. If the argument is a ticket or a path to notes, keep it as the source and go to instruction 5.
3. If there is no topic, ask the user in plain text, not with `AskUserQuestion`: "What would you like to think through?"
4. If the answer gives no usable topic, ask once more in plain text: "Tell me a little about what you're working on, and I'll suggest a name for the proposal."
5. Write a short topic name from the user's words, or from the ticket or notes when the argument is a ticket or a path.

### 2. Format

1. Ask with `AskUserQuestion`: "Which proposal format?" Use the header `Format` and the options Helix proposal / Design doc / RFC / Shape Up pitch.
2. Read the template of the chosen format. Do not read the others.

### 3. Context

1. Ask the user what they want to achieve.
2. Ask for the ticket link or text if there is one, and for the files involved if the work changes existing code. Accept "none".
3. Read only what the user named. Do not search the repo.
4. Run `git config user.name` and keep the result as the author name.

### 4. Open questions

1. List what the template's sections need and the user has not said.
2. Ask each item with `AskUserQuestion`: 2 to 4 options, your recommendation first, up to 4 questions per call.
3. For each question, state what the files you read show and your proposal.
4. Keep each answer with its question, for the questions section of the file. For the Helix proposal, mark these questions `All` in the concept column.
5. If the template has no questions section, keep the answer for the closest section.

### 5. Confirm

1. Show the topic, the format, the section list and the output path in one line.
2. Ask with `AskUserQuestion`: "Proceed?" Use the header `Proceed` and the options Y / N.
3. On `N`, stop and write nothing.
4. On `Y`, do not ask any earlier question again.

### 6. Create the file

1. For the Helix proposal, ask the user in plain text which concepts to start with. Ask for a name and one line each, and suggest some if the user asks.
2. Write the file to `docs/_proposals/YYYY-MM-DD-<topic>.md`, where `<topic>` is the topic in lowercase with spaces replaced by `-`.
3. Copy the template you read in step 2 into the file exactly. Do not rename, reorder, add or remove a heading, label or table column.
4. Replace only the `{placeholders}`. Fill them from the user's answers. Use the author name from step 3 and today's date.
5. Never drop a section. If a section has nothing to say, write `None.` under it.
6. For the Helix proposal, repeat the Concept block once for each concept from instruction 1, with `Status: Proposed`. Under Comparison, write only the table's header and separator rows. If there is only one concept, write `Not applicable: one concept.` in place of the table.
7. For every other format, fill every section now and go to step 9.
8. Show the user the file path.

### 7. Concepts (Helix proposal only)

Repeat for each concept, one at a time:

1. Ask with `AskUserQuestion` which concept to work on, or whether to add a new concept.
2. If the user adds a concept, ask for its name and one line. Write a Concept block with the next unused ID and `Status: Proposed` after the last Concept block, then continue with that concept.
3. Read that concept from the file. Show only that concept.
4. Ask follow-up questions with `AskUserQuestion` about how the parts connect, what the concept gives up, and what can fail.
5. Choose the diagram type for this concept from what it needs to show, and ask the user to confirm with `AskUserQuestion`, your pick first. Choose separately for each concept: C1 can use a different type from C2.
   - How the parts connect: `flowchart` (component diagram).
   - Who calls whom, in what order: `sequenceDiagram`.
   - What is stored and how it relates: `erDiagram`.
   - Code types and how they depend on each other: `classDiagram`.
   - If more than one fits, pick `flowchart`.
6. Update that concept in the file: the revised lines, `**Diagram:**` and `**Trade-offs:**`.
7. If the user drops the concept, set its status to `Rejected`. Otherwise leave the status `Proposed`.
8. Write every decision and open point in the Open questions table, with the concept ID in the concept column.
9. Ask whether to work on another concept. Repeat until the user says they are done.

### 8. Finish

1. If there is more than one concept, ask with `AskUserQuestion` which concept to choose. Use the concepts that are not rejected as the options.
2. Add one row to the Comparison table for every concept, including rejected ones. Write Yes in the Chosen column for the chosen concept and No for the others, and one short reason in the Why column. With one concept, skip this instruction.
3. Set the status of the chosen concept, or of the only concept, to `Accepted`.
4. Check that every row in the Open questions table has an answer or says "Open".

### 9. Report

1. Show the file path and the format used.
2. State what you verified in the files you read.
3. State what you did not run.
