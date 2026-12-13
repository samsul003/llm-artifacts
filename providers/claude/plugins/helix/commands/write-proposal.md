---
description: "Write a proposal document in a chosen format: Helix proposal, Google design doc, Rust RFC, or Basecamp Shape Up pitch"
argument-hint: "proposal [topic / ticket / path to notes]"
disable-model-invocation: true
allowed-tools: Read Write AskUserQuestion Bash(git config user.name)
---

## Agent Rules

- Write only the proposal file. Do not write code, do not edit other files, do not commit
- Run a small check only to verify a claim or confirm that a planned tool works. Run it on a copy outside the repo or with read-only commands, and remove the copy afterwards. Never change or install anything in the repo. Record in the proposal what you ran, what it showed and what you did not run
- Every sentence comes from the user's answers or a file you read. If there is no source, write `Open`
- Name the file, command, function or number, not a description of it
- Say each fact once. Do not repeat the heading or an earlier sentence
- Do not use "ensure", "robust", "seamless", "leverage", "various", "significantly", "may" or "might"
- Use active voice with a real subject: "`tsc` reports the error", not "the error is reported"
- After writing a section, check that each sentence has a source and that no banned word is used. Do not cut a fact the user gave

---

## Formatting Rules

Apply these to every file you write:

- Keep every blank line of the template.
- Write each paragraph on a single line, with a blank line between paragraphs.
- Write each list item and table row on its own line. Put table rows on consecutive lines, with no blank line between them.
- Write one Concept block per concept. A concept's ID is `C` and a number. Assign the numbers in step 5, in the order the user listed the concepts. A concept added later gets the next unused number. Never reuse or change an ID.
- In tables, write a concept's ID as it is in its title. The Open questions table also accepts `All`.
- Don't copy an HTML comment from the template.

---

## Formats

| Format                  | Use when                                                                      | Template                                                              |
| ----------------------- | ----------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| Helix proposal          | You want to think a design through and record the decisions                   | `${CLAUDE_PLUGIN_ROOT}/templates/proposal/helix-proposal.md`          |
| Google design doc       | You need to explain a design, its alternatives and its cross-cutting concerns | `${CLAUDE_PLUGIN_ROOT}/templates/proposal/google-design-doc.md`       |
| Rust RFC                | You want comments on a proposal before building it                            | `${CLAUDE_PLUGIN_ROOT}/templates/proposal/rust-rfc.md`                |
| Basecamp Shape Up pitch | The work has a fixed time budget and a scope that must be bounded             | `${CLAUDE_PLUGIN_ROOT}/templates/proposal/basecamp-shape-up-pitch.md` |

---

## Execution Flow

### 1. Topic

1. Run `git config user.name` and keep the result as the author name.
2. Set the topic from the command argument.
3. If the argument is a ticket or a path to notes, keep it as the source and go to instruction 6.
4. If there is no topic, ask the user in plain text, not with `AskUserQuestion`: "Hey {author name}, what would you like to think through?" If the author name is empty, ask "What would you like to think through?"
5. If the answer gives no usable topic, ask once more in plain text: "Tell me a little about what you're working on, and I'll suggest a name for the proposal."
6. Write a short topic name from the user's words, or from the ticket or notes when the argument is a ticket or a path.

### 2. Format

1. Ask with `AskUserQuestion`: "Which proposal format?" Use the header `Format` and the options Helix proposal / Google design doc / Rust RFC / Basecamp Shape Up pitch.
2. Read the template of the chosen format. Do not read the others.

### 3. Context

### 3.1. Plan the questions

1. Before you ask anything, list every question you need answered before you write the file, in this order: the goal, the source (link, path or text) if there is one, the files involved if the work changes existing code, then what the template's sections need that the user has not said. Build the list from the topic source and the template. Skip a question the user's earlier answers already cover. Always include the goal question, and when the topic source states a goal, offer it as the first option.
2. Count the questions.
3. Tell the user in one plain message, not with `AskUserQuestion`: thank them for the topic and the format, and say you would like to ask up to {number} questions to clarify a few things for the proposal. If the number is more than 4, say you will ask them in rounds of up to 4.

### 3.2. Ask the questions

1. Ask with `AskUserQuestion`, in the order of your list, up to 4 questions per call. If there are more than 4, ask the first 4, call the tool again for the next ones, and repeat until every question is asked. Never drop a question.
2. For each question give 2 to 4 options, your recommendation first. Build the options from the topic source when there is one. Offer "None" for the source and the files. The user can type their own answer.
3. Read only the files the user named. Do not search the repo. Before each later question, state what those files show and your proposal.
4. If an answer or a file raises more questions, tell the user how many in one plain message, then ask them the same way.
5. Keep each answer with its question, for the questions section of the file. For the Helix proposal, mark these questions `All` in the concept column.
6. If the template has no questions section, keep the answer for the closest section.

### 4. Confirm

1. Show the topic, the format, the section list and the output path in one line.
2. Ask with `AskUserQuestion`: "Proceed?" Use the header `Proceed` and the options Y / N.
3. On `N`, stop and write nothing.
4. On `Y`, do not ask any earlier question again.

### 5. Create the file

1. For the Helix proposal, ask the user in plain text which concepts to start with. Ask for a name and one line each, and suggest some if the user asks.
2. Write the file to `docs/_proposals/YYYY-MM-DD-<topic>.md`, where `<topic>` is the topic in lowercase with spaces replaced by `-`.
3. Copy the template you read in step 2 into the file exactly. Do not rename, reorder, add or remove a heading, label or table column.
4. Replace only the `{placeholders}`. Fill them from the user's answers. Use the author name from step 1 and today's date where the template has them. Draw the "Status quo" diagram as a `sequenceDiagram`. Use another type from step 6, instruction 5 only when the flow needs it.
5. Never drop a section. If a section has nothing to say, write `None.` under it.
6. For the Helix proposal, repeat the Concept block once for each concept from instruction 1, with `**Status:** Proposed ● **Effort:** Unknown ● **Approved by:** None` on one line. Under Comparison, write only the table's header and separator rows. If there is only one concept, write `Not applicable: one concept.` in place of the table.
7. For every other format, fill every section now and go to step 8.

### 6. Concepts (Helix proposal only)

Repeat for each concept, one at a time:

1. Ask with `AskUserQuestion` which concept to work on, or whether to add a new concept.
2. If the user adds a concept, ask for its name and one line. Write a Concept block after the last Concept block, with the next unused ID and the same starting values as step 5, instruction 6. Then continue with that concept.
3. Read that concept from the file. Show only that concept, as the idea. Do not say you are doing it: the command writes only the proposal file.
4. Ask follow-up questions with `AskUserQuestion` that walk a scenario through the concept: what goes in, what comes out, which parts talk to which and in what order, and what can fail. Ask about the behavior, not the setting that controls it. Say what happens, not an option, flag or file name. If an answer depends on such a detail, write it as an open point.
5. Choose the diagram type for this concept from what it needs to show, and ask the user to confirm with `AskUserQuestion`, your pick first. Choose separately for each concept: C1 can use a different type from C2.
   - Who calls whom, in what order: `sequenceDiagram` (default).
   - How the parts connect: `flowchart` (component diagram).
   - What is stored and how it relates: `erDiagram`.
   - Code types and how they depend on each other: `classDiagram`.
   - If more than one fits, pick `sequenceDiagram`.
6. Update that concept in the file: the revised lines and `**Diagram:**`. Replace the diagram placeholder under `**Diagram:**` with the diagram in a `mermaid` code fence. Then write `**Trade-offs:**` yourself: what the concept gives up, a case likely to break, or a failure. Write only what the user's answers and the files you read support. Do not ask the user to pick the trade-offs.
7. Check each claim in the concept against the files you read, or with a small check under the Agent Rules. Fix what is wrong.
8. Give the user the file path and the concept's title, for example `Concept - C1`. Do not print the concept in the chat. Say in one line each what you verified, what you could not verify and what you fixed. Ask in plain text, not with `AskUserQuestion`, that they check the concept in the file and report anything incorrect. Fix what they report, give the path again and ask again.
9. Suggest an `Effort` size with a one-line reason: `XS`, `S`, `M`, `L` or `XL`, for the implementation work relative to the other concepts. Set it when the user agrees.
10. Set `**Approved by:** {author name} and Claude` only when you and the user both agree the concept is correct.
11. If the user drops the concept, set its status to `Rejected`. Otherwise leave the status `Proposed`.
12. Write every decision and open point in the Open questions table, with the concept ID in the concept column. Keep the rows grouped by concept: the `All` rows first, then C1, C2 and so on, each group in the order the rows were added. Put a new row at the end of its group, renumber the `#` column, and update any row number that an answer mentions.
13. Ask whether to work on another concept. Repeat until the user says they are done.

### 7. Finish

1. A concept must be approved before it is chosen or accepted. If a concept that is not rejected has `**Approved by:** None`, go back to step 6 for it first. If there is more than one concept, ask with `AskUserQuestion` which concept to choose. Use the concepts that have an `**Approved by:**` name and are not rejected as the options.
2. Add one row to the Comparison table for every concept, including rejected ones. Write Yes in the Chosen column for the chosen concept and No for the others, and one short reason in the Why column. With one concept, skip this instruction.
3. Set the status of the chosen concept, or of the only concept, to `Accepted`.
4. Check that every row in the Open questions table has an answer or says "Open".

### 8. Report

1. Show the file path and the format used.
2. State what you verified in the files you read.
3. State what you did not run.
