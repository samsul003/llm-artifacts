import type { SessionTokenUsage } from "../types/index.ts";

/**
 * Computes the share of input tokens that were read from the cache.
 * @returns A percentage from 0 to 100, or 0 when there are no input tokens.
 */
export function getCacheHitPercent({ input, cacheRead, cacheWrite }: SessionTokenUsage): number {
  const inputTokens = input + cacheRead + cacheWrite;

  return inputTokens > 0 ? (cacheRead / inputTokens) * 100 : 0;
}
