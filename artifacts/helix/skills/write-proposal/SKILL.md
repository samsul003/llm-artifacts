---
name: write-proposal
description: "Write a proposal document in a chosen format: Helix proposal, Google design doc, Rust RFC, or Basecamp Shape Up pitch"
argument-hint: "proposal [topic / ticket / path to notes]"
allowed-tools: Read Write Bash(git config user.name)
---

## Formats

| Format                  | Use when                                                                      | Template                               |
| ----------------------- | ----------------------------------------------------------------------------- | -------------------------------------- |
| Helix proposal          | You want to think a design through and record the decisions                   | `templates/helix-proposal.md`          |
| Google design doc       | You need to explain a design, its alternatives and its cross-cutting concerns | `templates/google-design-doc.md`       |
| Rust RFC                | You want comments on a proposal before building it                            | `templates/rust-rfc.md`                |
| Basecamp Shape Up pitch | The work has a fixed time budget and a scope that must be bounded             | `templates/basecamp-shape-up-pitch.md` |

---

## Execution Flow

Follow the Agent Rules and the Formatting Rules at the end of this file in every step.

### 1. Topic

1. Run `git config user.name` and keep the result as the author name.
2. Set the topic from the command argument. If the argument is a ticket or a path to notes, keep it as the source.
3. Only when instruction 2 found no topic, ask the user in the reply: "Hey {author name}, what would you like to think through?" If the author name is empty, ask "What would you like to think through?" If the answer gives no usable topic, ask once more in plain text: "Tell me a little about what you're working on, and I'll suggest a name for the proposal."
4. Write a short topic name from the user's words, or from the ticket or notes when the argument is one.

### 2. Format

1. Ask the user in the reply, one question at a time, and wait for the answer: "Which proposal format?" Options: Helix proposal / Google design doc / Rust RFC / Basecamp Shape Up pitch.
2. Read the template of the chosen format. Its path is relative to the folder that holds this file. Do not read the others.

### 3. Basics

Ask the user in the reply, one question at a time, and wait for each answer. Give 2 to 4 options, your recommendation first. The user can type their own answer.

1. Goals: "What must be true when the work is done?" When the topic source states a goal, offer it as the first option.
2. Non-goals: "What is left out?" Offer "None".
3. Source: "Is there a link, a path or text?" Skip this question when step 1 set a source. Offer "None".

Keep the answers for the Goals and non-goals section and for the Source line. Read only the files the user names. Do not search the repo.

### 4. Confirm

1. Show the topic, the format, the section list and the output path in one line.
2. Ask the user in the reply and wait for the answer: "Proceed?" Options: Y / N.
3. On `N`, stop and write nothing. On `Y`, do not ask any earlier question again.

### 5. Create the file

1. Write the file to `docs/_proposals/YYYY-MM-DD-<topic>.md`, where `<topic>` is the topic in lowercase with spaces replaced by `-`.
2. Copy the template you read in step 2 into the file. Keep every heading, label and blank line. The Comparison table is the one exception: it has one column per goal, so name each goal column after a goal from step 3.
3. Replace the `{placeholders}` from the user's answers. Use the author name from step 1 and today's date where the template has them. Write the goals and non-goals from step 3. Draw the "Status quo" diagram as a `sequenceDiagram` when an existing flow changes, and write `None.` when it does not. A section with nothing to say gets `None.`, and a fact with no source gets `Open`.
4. For every format except the Helix proposal, ask the user the questions the template's sections still need, one at a time, fill every section and go to step 8.
5. For the Helix proposal, formulate 3 to 4 concepts from the topic only. Write each as a Concept block with its name, one sentence about what it does, `**Status:** Proposed ● **Effort:** Unknown ● **Approved by:** None` on one line, and `Open.` under `**Diagram:**` and under `**Trade-offs:**`. Under Comparison, write only the table's header and separator rows.
6. For the Helix proposal, give the user the file path and ask the user to confirm the concepts, rename one, add one or drop one. Change the file as the user answers, then go to step 6.

### 6. Concepts (Helix proposal only)

Repeat for each concept, one at a time, in three parts: the interview, the checks and the decisions.

**Interview**

1. Ask the user in the reply, and wait for the answer, which concept to work on, or whether to add a new concept. The options are the concepts the user confirmed in step 5.
2. If the user adds a concept, ask for its name and one sentence. Write a Concept block after the last Concept block, with the next unused ID and the starting values from step 5. Then continue with that concept.
3. Read that concept from the file. Show only that concept, as the idea.
4. Ask whether this concept changes a goal or a non-goal. When the user says yes, change the Goals and non-goals section in the file.
5. Ask follow-up questions in the reply, one at a time, that walk a scenario through the concept: what goes in, what comes out, which parts talk to which and in what order, and what can fail. Ask about the behavior, not the setting that controls it. Say what happens, not an option, flag or file name. If an answer depends on such a detail, write it as an open point.
6. Ask the user in the reply whether they want a diagram for this concept. If the answer is no, write `None.` under `**Diagram:**` and skip the rest of this instruction. If the answer is yes, choose the diagram type from what the concept needs to show, and ask the user in the reply to confirm, your pick first. Choose separately for each concept: C1 can use a different type from C2.
   - Who calls whom, in what order: `sequenceDiagram` (default).
   - How the parts connect: `flowchart` (component diagram).
   - What is stored and how it relates: `erDiagram`.
   - Code types and how they depend on each other: `classDiagram`.
   - If more than one fits, pick `sequenceDiagram`.
7. Update that concept in the file: the revised lines and `**Diagram:**`. When the user wants a diagram, replace the placeholder under `**Diagram:**` with the diagram in a `mermaid` code fence. Then write `**Trade-offs:**` yourself: what the concept gives up, a case likely to break, or a failure. Write only what the user's answers and the files you read support. Do not ask the user to pick the trade-offs.

**Checks**

8. Check each claim in the concept against the files you read, or with a small check under the Agent Rules. Fix what is wrong.
9. Give the user the file path and the concept's title, for example `Concept - C1`. Do not print the concept in the chat. Say in one line each what you verified, what you could not verify and what you fixed. Ask the user to check the concept in the file and report anything incorrect. Fix what they report, give the path again and ask again.

**Decisions**

10. Suggest an `Effort` size with a one-line reason: `XS`, `S`, `M`, `L` or `XL`, for the implementation work relative to the other concepts. Set it when the user agrees.
11. Set `**Approved by:** {author name} and {your model name}` only when you and the user both agree the concept is correct.
12. If the user drops the concept, set its status to `Rejected`. Otherwise leave the status `Proposed`.
13. Write every decision and open point in the Open questions table, with the concept ID or `All` in the concept column. Group the rows by concept: `All` first, then C1, C2 and so on, each group in the order added. Put a new row at the end of its group, renumber the `#` column and update any row number that an answer mentions. While a question is open, write `Open` in the Answer and the Decided by columns.
14. Ask whether to work on another concept. Repeat until the user says they are done.

### 7. Finish

1. A concept must be approved before it is chosen or accepted. If a concept that is not rejected has `**Approved by:** None`, go back to step 6 for it first. If there is more than one concept, ask the user in the reply which concept to choose. Use the concepts that have an `**Approved by:**` name and are not rejected as the options.
2. Add one row to the Comparison table for every concept, including rejected ones. In each goal column write Yes when the concept meets the goal as designed, and No when it does not. Write Yes in the Chosen column for the chosen concept and No for the others, and one short reason in the Why column. Name a goal that is No in the reason.
3. Set the status of the chosen concept, or of the only concept, to `Accepted`.
4. Check that every row in the Open questions table has an answer or says "Open".

### 8. Report

Show the file path and the format used, what you verified in the files you read, and what you did not run.

---

## Agent Rules

- Write only the proposal file. Do not write code, do not edit other files, do not commit
- Run a small check only to verify a claim or confirm that a planned tool works. Run it on a copy outside the repo or with read-only commands, and remove the copy afterwards. Never change or install anything in the repo. Record in the proposal what you ran, what it showed and what you did not run
- Every sentence comes from the user's answers or a file you read. If there is no source, write `Open`
- Name the file, command, function or number, not a description of it
- Say each fact once. Do not repeat the heading or an earlier sentence
- Do not use "ensure", "robust", "seamless", "leverage", "various", "significantly", "may" or "might"
- Use active voice with a real subject: "`tsc` reports the error", not "the error is reported"
- After writing a section, check that no banned word is used. Do not cut a fact the user gave

---

## Formatting Rules

Apply these to every file you write:

- Keep every blank line of the template.
- Write each paragraph on a single line, with a blank line between paragraphs.
- Write each list item and table row on its own line. Put table rows on consecutive lines, with no blank line between them.
- Write one Concept block per concept. A concept's ID is `C` and a number. Number the concepts in the order you write them in step 5. A concept added later gets the next unused number. Never reuse or change an ID.
- In tables, write a concept's ID as it is in its title. The Open questions table also accepts `All`.
- Don't copy an HTML comment from the template.
