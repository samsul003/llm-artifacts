# Writing style

Applies to every doc, GitHub issue body, GitHub comment and PR description.

- Write short sections with a bold label or a heading, and use bullets. One fact per bullet.
- Use a table to compare things or to list commands, files or settings.
- Split a paragraph that runs past about three sentences. Never post one dense paragraph.
- Use code formatting only for what the reader copies or searches for, such as a command or a file path. Do not format every status, job name or ordinary word as code.
- Do not start a sentence with "They" or "It" to continue the last one. Write one sentence: "Run the tests with coverage:", not "Run the tests. They print a coverage table:".
- Put the sentence that explains a code block directly before it. One block has one purpose: do not put commands for different steps in one block.
- Show the real command in an example, not a placeholder, unless the text explains the pattern.
- Put a bold label, a sentence or a heading before every table. Two tables next to each other with no label read as one.
- Put rules and descriptions before the tables and lists they apply to.
- Group by subject. One section per tool holds its install and update steps. Do not make an Install section and an Update section that each split by tool.
- Use a heading only to group content. Do not add a sub-heading when the sentence before the block already says what it does.
- Do not list single words as bullets. Put them on one line, separated by a circle (`●`).
- Use a blockquote only for words from another source, and name the source next to it. Do not use one for your own explanation.
- Do not add a sentence that nobody asked for, such as a note about an edge case.
- Write a doc in the format of its type, and do not mix types in one doc. The formats are in the table below.
- Reread the text as it renders before saving or posting it.

**Doc types**

| Type            | Use for                                                                           | Format                                                                                                        |
| --------------- | --------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| README          | The repo, or a package or skill folder that a user installs                       | Title, one sentence on what it is, an example, a table of what it holds, then install and remove commands     |
| Reference       | A folder that holds several items and has rules for adding one, such as `skills/` | A map of the items first, then one section per subject. A procedure only as a short "Add a …" list at the end |
| Guide           | A task with an order, such as setting up a tool                                   | The goal, then numbered steps with the real command in each, then how to check the result                     |
| Troubleshooting | Failures that a reader sees in a log or an error                                  | One entry per symptom: a sentence that describes it, then a Cause, Check and Fix table                        |
| Concept         | A decision or an idea that the reader must understand before acting               | What it is, why it exists, the rules, then examples. No steps                                                 |
| ADR             | A decision that is recorded once and not edited                                   | The template in `docs/adr/README.md`                                                                          |

**Choosing between README and Reference**

- A README answers "how do I use this". A Reference answers "what is in this folder and how do I add to it".
- A folder README that lists packages is a Reference, so its table goes first. A package README that a user installs from is a README, so its example and table go first and its install and remove commands follow.
