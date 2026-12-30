import { COUNT_UNIT, COUNT_UNIT_WHOLE_FROM } from "../constants/index.ts";

/**
 * Formats a token count: one decimal below 100k, none from 100k, `M` from a million.
 * @returns For example `1.2k`, `183k` or `1.8M`.
 */
export function formatTokens(count: number): string {
  if (count >= COUNT_UNIT.MILLION) return `${(count / COUNT_UNIT.MILLION).toFixed(1)}M`;

  if (count >= COUNT_UNIT.THOUSAND) {
    return `${(count / COUNT_UNIT.THOUSAND).toFixed(count >= COUNT_UNIT_WHOLE_FROM ? 0 : 1)}k`;
  }

  return `${count}`;
}
