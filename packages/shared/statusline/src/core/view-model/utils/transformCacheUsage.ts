import type { TokenUsage } from "../../types.ts";
import { STATS_ICON } from "../constants.ts";
import { transformTokenCount } from "./transformTokenCount.ts";

/**
 * Turns the cache stats of a session into text: the tokens read from the cache and the cache hit.
 * @returns For example `♻2.1M ✔97.4%`.
 */
export function transformCacheUsage(totals: TokenUsage, cacheHitPercent: number): string {
  const cacheRead = `${STATS_ICON.CACHE_READ}${transformTokenCount(totals.cacheRead)}`;
  const cacheHit = `${STATS_ICON.CACHE_HIT}${cacheHitPercent.toFixed(1)}%`;

  return `${cacheRead} ${cacheHit}`;
}
