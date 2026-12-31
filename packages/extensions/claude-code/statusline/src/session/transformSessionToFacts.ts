import type { Facts } from "@llm-artifacts/statusline-core";
import { RATE_LIMIT_LABEL } from "../constants/index.ts";
import type { TransformSessionToFactsOptions } from "./types.ts";

/**
 * The Claude Code adapter: maps what the plugin API reports about a session to the facts the core pipeline takes.
 * @returns The facts, with no branch, since the plugin API reports none.
 */
export function transformSessionToFacts(options: TransformSessionToFactsOptions): Facts {
  const { cwd, model, usages, snapshot } = options;
  const { context, rateLimits, cost } = snapshot;

  return {
    directory: cwd,
    branch: null,
    model,
    usages,
    cost: cost?.usd ?? null,
    context: { tokens: context.tokens ?? null, contextWindow: context.window },
    rateLimits: rateLimits.flatMap(({ kind, percentUsed }) =>
      kind in RATE_LIMIT_LABEL ? [{ label: RATE_LIMIT_LABEL[kind] as string, percentUsed }] : []
    )
  };
}
