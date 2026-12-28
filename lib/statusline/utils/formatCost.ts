import { NUMBER_FORMAT_STYLE } from "../constants/index.ts";
import type { FormatCostOptions } from "../types/index.ts";

/**
 * Formats the estimated cost of a session. The amount is not converted: the symbol and its
 * position follow the locale, with no space between them and the number.
 * @returns For example `~$0.42`, or an empty string when the cost is missing or 0.
 */
export function formatCost({ amount, currency, locale }: FormatCostOptions): string {
  if (!amount) return "";

  const formatted = new Intl.NumberFormat(locale, {
    style: NUMBER_FORMAT_STYLE.CURRENCY,
    currency
  }).format(amount);

  return `~${formatted.replace(/\s/gu, "")}`;
}
