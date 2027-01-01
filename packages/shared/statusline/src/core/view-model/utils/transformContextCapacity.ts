import { CONTEXT_CAPACITY_RULES } from "../constants.ts";
import { createCountTransformer } from "./createCountTransformer.ts";

/**
 * Transforms a context capacity into text.
 * @returns For example `1M`, `43k`, or the plain number below 1000.
 */
export function transformContextCapacity(count: number): string {
  return createCountTransformer(CONTEXT_CAPACITY_RULES)(count);
}
