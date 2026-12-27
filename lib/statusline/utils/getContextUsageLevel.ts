import { CONTEXT_USAGE_LEVEL, CONTEXT_USAGE_PERCENT } from "../constants/index.ts";
import type { ContextUsageLevel } from "../types/index.ts";

/**
 * Rates the context usage: low below 60%, high below 85%, full from 85%.
 * @returns `low` when the percentage is unknown.
 */
export function getContextUsageLevel(percent: number | null): ContextUsageLevel {
  if (percent === null || percent < CONTEXT_USAGE_PERCENT.HIGH) {
    return CONTEXT_USAGE_LEVEL.LOW;
  }

  return percent < CONTEXT_USAGE_PERCENT.FULL ? CONTEXT_USAGE_LEVEL.HIGH : CONTEXT_USAGE_LEVEL.FULL;
}
