# @llm-artifacts/cc-statusline

A Claude Code plugin that draws the status line under the prompt as one row.

The row follows this scheme:

```text
<folder> <model>   <input> <output> <cacheRead> <cacheHit> <used>/<window> <percent> 5h:<percent> 7d:<percent>
```

An example with values:

```text
learning-topics claude-sonnet-5-5                ↑46 ↓12.2k ♻7.2M ✔99.7% 338k/1M ◔33.8% 5h:14% 7d:24%
```

The left side is the folder and the model, and the table lists the right side in order:

| Item              | Description                                                                                                          |
| ----------------- | -------------------------------------------------------------------------------------------------------------------- |
| `↑<input>`        | Uncached input tokens, summed over the requests since the plugin loaded                                              |
| `↓<output>`       | Output tokens, summed the same way                                                                                   |
| `♻<cacheRead>`    | Cache read tokens, summed the same way                                                                               |
| `✔<cacheHit>`     | Cache read tokens as a share of all input tokens, uncached and cached                                                |
| `<used>/<window>` | Tokens in the context and the context window                                                                         |
| `◔<percent>`      | Share of the window in use. The circle fills in four steps, and the color goes green, yellow, red at 60% and 85%     |
| `5h`, `7d`        | Rate limit windows. They show only on a subscription after a response reported them. The value turns orange from 75% |

The totals start at zero when the plugin loads, so a resumed session does not count what came before.

Add the marketplace:

```bash
claude plugin marketplace add samsul003/llm-artifacts
```

Install the plugin:

```bash
claude plugin install cc-statusline@llm-artifacts
```

The row replaces the output of a `statusLine` command in `settings.json`. To go back to that output, remove the plugin:

```bash
claude plugin uninstall cc-statusline@llm-artifacts
```

**Upgrade from `claude-code-statusline`**

The plugin was renamed from `claude-code-statusline` to `cc-statusline`. Refresh the marketplace in one of two ways:

- In a Claude Code session, open `/plugin`, go to the marketplaces, and update `llm-artifacts`.
- In a terminal, run:

  ```bash
  claude plugin marketplace update llm-artifacts
  ```

The update replaces the old plugin with `cc-statusline`, and no install is needed. If `cc-statusline` does not show in `/plugin`, install it:

```bash
claude plugin install cc-statusline@llm-artifacts
```

After that, `claude plugin update cc-statusline@llm-artifacts` works as before. The old name fails with `not found in marketplace`.
