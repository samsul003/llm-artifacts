import { COUNT_UNIT } from "../constants/index.ts";

/**
 * Formats a context size: `M` from a million, whole thousands below.
 * @returns For example `1M`, `43k`, or the plain number below 1000.
 */
export function formatContextSize(count: number): string {
  if (count >= COUNT_UNIT.MILLION) return `${Number((count / COUNT_UNIT.MILLION).toFixed(1))}M`;

  return count >= COUNT_UNIT.THOUSAND ? `${Math.round(count / COUNT_UNIT.THOUSAND)}k` : `${count}`;
}
