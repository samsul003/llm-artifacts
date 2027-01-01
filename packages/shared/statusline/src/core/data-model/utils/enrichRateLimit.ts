import type { RateLimit } from "../../types.ts";
import type { RateLimitLevel } from "../types.ts";
import { enrichLevel } from "./enrichLevel.ts";

/**
 * Rates the percent of a rate limit.
 * @returns The rate limit unchanged, with its level.
 */
export function enrichRateLimit(limit: RateLimit): RateLimitLevel {
  return { limit, level: enrichLevel(limit.percentUsed) };
}
