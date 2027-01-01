import { LEVEL, LEVEL_ABOVE, LEVEL_FULL_PERCENT } from "../constants.ts";
import type { Level } from "../types.ts";

/**
 * Rates a share on the shared scale: low up to 25%, then medium, high and critical, and full from 100%.
 */
export function enrichLevel(percent: number): Level {
  if (percent >= LEVEL_FULL_PERCENT) return LEVEL.FULL;

  return LEVEL_ABOVE.findLast(({ above }) => percent > above)?.level ?? LEVEL.LOW;
}
