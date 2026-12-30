# @llm-artifacts/pi-statusline

A Pi extension that replaces the footer with one line of session stats.

The line follows this scheme:

```text
<folder> <branch> <model>   <input> <output> <cacheRead> <cacheHit> <used>/<window> <percent> <compaction>
```

An example with values:

```text
llm-artifacts main Qwen3.5-35B-A3B             ↑57.1k ↓45.0k ♻2.1M ✔97.3% 43k/82k ◑52.5% ▶
```

The left side is the folder, the git branch and the short model name, and the table lists the right side in order:

| Item              | Description                                                                                                      |
| ----------------- | ---------------------------------------------------------------------------------------------------------------- |
| `↑<input>`        | Input tokens summed over the assistant messages on the current branch                                            |
| `↓<output>`       | Output tokens, summed the same way                                                                               |
| `♻<cacheRead>`    | Cache read tokens, summed the same way                                                                           |
| `✔<cacheHit>`     | Cache read tokens as a share of all input tokens: uncached, cache read and cache write                           |
| `<used>/<window>` | Tokens in the context and the context window                                                                     |
| `◑<percent>`      | Share of the window in use. The circle fills in four steps, and the color goes green, yellow, red at 60% and 85% |
| `▶`, `⏸`          | `▶` means automatic compaction is on. `⏸` means `compaction.enabled` is `false`                                  |

The cache hit and the compaction icon are not read from Pi's own footer. The cache hit is `cacheRead / (input + cacheRead + cacheWrite)`, and the icon reads `compaction.enabled` from `settings.json` in the agent directory once per session. A project-level `.pi/settings.json` is not read.

Install the extension:

```bash
pi install npm:@llm-artifacts/pi-statusline
```

Restart Pi afterwards. To get the built-in footer back, remove the package:

```bash
pi remove npm:@llm-artifacts/pi-statusline
```
