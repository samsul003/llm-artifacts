# @llm-artifacts/statusline

The statusline library that the Pi and Claude Code statuslines share. It turns what a host reports into a row of styled segments and paints the row through a `HostPainter` that the host supplies.

Internal package of this repo. It is not published, and only the extensions in `packages/extensions/` use it.

## How a host calls it

```ts
import { statusline } from "@llm-artifacts/statusline";

const output = statusline(record, painter);
```

- `record`: a `HostRecord`. Only `directory` is required. A host builds it as a `ProfileRecord` of its own `HostProfile`.
- `painter`: a `HostPainter` with `paintText`, `joinSpans`, `joinSegments` and `placeSides`.
- The result is the output type of the painter.

## Docs

| Doc                                 | Answers                                                       |
| ----------------------------------- | ------------------------------------------------------------- |
| [layers.md](docs/layers.md)         | The three layers, the facade, and which part depends on which |
| [hosts.md](docs/hosts.md)           | What a host owns, and why the library never imports a host    |
| [add-a-host.md](docs/add-a-host.md) | The steps to add another host                                 |
| [glossary.md](docs/glossary.md)     | Each term once                                                |
