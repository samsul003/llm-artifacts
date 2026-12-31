import { CONTEXT_USAGE_KIND, CONTEXT_USAGE_LEVEL } from "../constants.ts";
import type { ContextUsage, ContextUsageLevel } from "../types.ts";
import { getContextUsagePercent } from "./getContextUsagePercent.ts";
import { getPercentUsageLevel } from "./getPercentUsageLevel.ts";

/**
 * Rates the context usage: low up to 25%, then medium, high and critical, and full from 100%.
 * @returns `low` while the token count is unknown.
 */
export function getContextUsageLevel(usage: ContextUsage): ContextUsageLevel {
  if (usage.kind !== CONTEXT_USAGE_KIND.KNOWN) return CONTEXT_USAGE_LEVEL.LOW;

  return getPercentUsageLevel(getContextUsagePercent(usage));
}
