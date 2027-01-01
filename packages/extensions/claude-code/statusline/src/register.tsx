import { read, update, type Register } from "claude-code";
import { statusline } from "@llm-artifacts/statusline";
import { buildHostRecord } from "./session/index.ts";
import { usagesAtom } from "./state/index.ts";
import { createHostPainter } from "./painter/index.ts";

/**
 * Records the tokens of every model request and draws them in the status line.
 * The engine requires `register` to be a function declaration.
 */
export function register(on: Parameters<Register>[0]): void {
  // turn.step streams, so the hook is an async generator that forwards the chunks
  on("turn.step", async function* ($, e, next) {
    const result = yield* next(e);
    const { usage } = result;

    // A step can end without a usage record
    if (!usage) return result;

    const {
      input_tokens: input,
      output_tokens: output,
      cache_read_input_tokens: cacheRead,
      cache_creation_input_tokens: cacheWrite
    } = usage;

    await update($, usagesAtom, usages => [...usages, { input, output, cacheRead, cacheWrite }]);

    return result;
  });

  // Drawing a tree here replaces the output of the user's status line command
  on("ui.render", { component: "StatusLine" }, async ($, e) => {
    const [usages, snapshot, cwd, model] = await Promise.all([
      read($, usagesAtom),
      $.session.usage(),
      $.session.cwd(),
      $.session.model()
    ]);

    return statusline(
      buildHostRecord({ cwd, model, usages, snapshot }),
      createHostPainter({ ...$.ui.resolve(e), columns: e.props.columns })
    );
  });
}
