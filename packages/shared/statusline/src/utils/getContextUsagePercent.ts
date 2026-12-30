import type { ContextWindowUsage } from "../types/index.ts";

/**
 * Computes the share of the context window in use.
 * @returns The percentage, or null if there is no usage or the token count is unknown.
 */
export function getContextUsagePercent(usage?: ContextWindowUsage): number | null {
  if (!usage || typeof usage.tokens !== "number") return null;

  return (usage.tokens / usage.contextWindow) * 100;
}
