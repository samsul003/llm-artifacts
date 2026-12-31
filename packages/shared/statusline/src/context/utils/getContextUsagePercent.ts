import type { KnownContextUsage } from "../types.ts";

/**
 * Computes the share of the context capacity in use.
 * @returns The percentage, which is above 100 when the context has overflowed.
 */
export function getContextUsagePercent({ tokens, capacity }: KnownContextUsage): number {
  return (tokens / capacity) * 100;
}
