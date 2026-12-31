import {
  CONTEXT_USAGE_FULL_PERCENT,
  CONTEXT_USAGE_LEVEL,
  CONTEXT_USAGE_LEVEL_ABOVE
} from "../constants.ts";
import type { ContextUsageLevel } from "../types.ts";

/**
 * Rates a usage percentage on the shared scale: low up to 25%, then medium, high and critical, and full from 100%.
 */
export function getPercentUsageLevel(percent: number): ContextUsageLevel {
  if (percent >= CONTEXT_USAGE_FULL_PERCENT) return CONTEXT_USAGE_LEVEL.FULL;

  return (
    CONTEXT_USAGE_LEVEL_ABOVE.findLast(({ above }) => percent > above)?.level ??
    CONTEXT_USAGE_LEVEL.LOW
  );
}
