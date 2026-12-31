import type { Facts } from "@llm-artifacts/statusline-core";
import type { TransformSessionToFactsOptions } from "./types.ts";
import { getSessionCost, getSessionUsages } from "./utils/index.ts";

/**
 * The Pi adapter: maps what Pi reports about a session to the facts the core pipeline takes.
 * @returns The facts, with no rate limits, since Pi reports none.
 */
export function transformSessionToFacts(options: TransformSessionToFactsOptions): Facts {
  const { cwd, branch, modelId, entries, context } = options;

  return {
    directory: cwd,
    branch,
    model: modelId ?? null,
    usages: getSessionUsages(entries),
    cost: getSessionCost(entries),
    context: context ? { tokens: context.tokens, contextWindow: context.contextWindow } : null,
    rateLimits: []
  };
}
