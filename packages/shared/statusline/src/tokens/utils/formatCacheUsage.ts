import { formatTokenCount } from "../../count/index.ts";
import { STATS_ICON } from "../constants.ts";
import type { SessionTokenUsage } from "../types.ts";
import { getCacheHitPercent } from "./getCacheHitPercent.ts";

/**
 * Formats the cache stats of a session: the tokens read from the cache and the cache hit.
 * @returns For example `♻2.1M ✔97.4%`.
 */
export function formatCacheUsage(totals: SessionTokenUsage): string {
  const cacheRead = `${STATS_ICON.CACHE_READ}${formatTokenCount(totals.cacheRead)}`;
  const cacheHit = `${STATS_ICON.CACHE_HIT}${getCacheHitPercent(totals).toFixed(1)}%`;

  return `${cacheRead} ${cacheHit}`;
}
