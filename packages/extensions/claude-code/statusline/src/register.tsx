import { read, update } from "claude-code";
import type { Register } from "claude-code";
import { getStatusDisplay } from "@llm-artifacts/statusline-core";
import { transformSessionToFacts } from "./session/index.ts";
import { usagesAtom } from "./state/usagesAtom.ts";
import { renderStatusLine } from "./status-line/index.ts";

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
    const facts = transformSessionToFacts({ cwd, model, usages, snapshot });

    return renderStatusLine(getStatusDisplay(facts), {
      ...$.ui.resolve(e),
      columns: e.props.columns
    });
  });
}
