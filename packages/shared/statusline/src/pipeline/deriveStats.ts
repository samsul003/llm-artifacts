import {
  getContextUsageLevel,
  getPercentUsageLevel,
  normalizeContextUsage
} from "../context/index.ts";
import { addTokenUsage, getCacheHitPercent, ZERO_TOKEN_USAGE } from "../tokens/index.ts";
import { getFolderName } from "../utils/index.ts";
import type { Facts, Stats } from "./types.ts";
import { getModelName } from "./utils/index.ts";

/**
 * Stage 1 of the pipeline: turns the raw facts of a session into typed stats, with no display text.
 */
export function deriveStats(facts: Facts): Stats {
  const { directory, branch, model, usages, cost, context, rateLimits } = facts;
  const totals = usages.reduce(addTokenUsage, ZERO_TOKEN_USAGE);
  const normalizedContext = normalizeContextUsage(context ?? undefined);

  return {
    folder: getFolderName(directory),
    branch,
    model: getModelName(model),
    totals,
    cacheHitPercent: getCacheHitPercent(totals),
    cost,
    context: normalizedContext,
    contextLevel: getContextUsageLevel(normalizedContext),
    rateLimits: rateLimits.map(limit => ({
      ...limit,
      level: getPercentUsageLevel(limit.percentUsed)
    }))
  };
}
