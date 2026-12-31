import { CONTEXT_CAPACITY_RULES } from "../constants.ts";
import { createCountFormatter } from "./createCountFormatter.ts";

/**
 * Formats a context capacity.
 * @returns For example `1M`, `43k`, or the plain number below 1000.
 */
export function formatContextCapacity(count: number): string {
  return createCountFormatter(CONTEXT_CAPACITY_RULES)(count);
}
