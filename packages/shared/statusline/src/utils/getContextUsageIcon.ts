import { CONTEXT_USAGE_ICON } from "../constants/index.ts";

/**
 * Picks the circle that matches the context usage, one step per 25%.
 * @returns A circle from empty to full.
 */
export function getContextUsageIcon(percent: number): string {
  const step = Math.round(percent / CONTEXT_USAGE_ICON.STEP_PERCENT);
  const index = Math.min(CONTEXT_USAGE_ICON.LEVELS.length - 1, Math.max(0, step));

  return CONTEXT_USAGE_ICON.LEVELS[index] as string;
}
