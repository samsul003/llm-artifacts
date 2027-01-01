import type { TokenUsage } from "../../types.ts";

/**
 * Computes the share of input tokens that were read from the cache.
 * @param totals The sum of the usages of all the requests.
 * @returns A percentage from 0 to 100, or 0 when there are no input tokens.
 */
export function enrichCacheHitPercent(totals: TokenUsage): number {
  const { input, cacheRead, cacheWrite } = totals;
  const inputTokens = input + cacheRead + cacheWrite;

  return inputTokens > 0 ? (cacheRead / inputTokens) * 100 : 0;
}
