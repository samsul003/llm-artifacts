import { CURRENCY } from "../constants/index.ts";
import { formatContextUsage } from "../context/index.ts";
import { formatCacheUsage, formatTokenUsage } from "../tokens/index.ts";
import { formatCost } from "../utils/index.ts";
import type { Stats, StatusDisplay } from "./types.ts";

/**
 * Stage 2 of the pipeline: turns the stats into the display texts a renderer draws.
 */
export function formatStats(stats: Stats): StatusDisplay {
  const { folder, branch, model, totals, cost, context, contextLevel, rateLimits } = stats;

  return {
    folder,
    branch,
    model,
    tokens: formatTokenUsage(totals),
    cache: formatCacheUsage(totals),
    cost: formatCost({ amount: cost ?? undefined, currency: CURRENCY.USD }) || null,
    context: { text: formatContextUsage(context), level: contextLevel },
    rateLimits: rateLimits.map(({ label, percentUsed, level }) => ({
      label,
      text: `${Math.round(percentUsed)}%`,
      level
    }))
  };
}
