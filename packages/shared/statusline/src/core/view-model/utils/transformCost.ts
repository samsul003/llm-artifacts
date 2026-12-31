import { COST_CURRENCY, COST_NUMBER_STYLE } from "../constants.ts";

/**
 * Turns the cost of a session into text. The amount is not converted: the symbol and its position follow the system locale, with no space between them and the number.
 * @returns For example `~$0.42`, or null when there is no cost. A cost of 0 is shown, because the host decides what 0 means.
 */
export function transformCost(cost: number | null): string | null {
  if (cost === null) return null;

  const formatted = new Intl.NumberFormat(undefined, {
    style: COST_NUMBER_STYLE,
    currency: COST_CURRENCY
  }).format(cost);

  return `~${formatted.replace(/\s/gu, "")}`;
}
