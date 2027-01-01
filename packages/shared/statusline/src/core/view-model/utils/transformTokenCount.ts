import { TOKEN_COUNT_RULES } from "../constants.ts";
import { createCountTransformer } from "./createCountTransformer.ts";

/**
 * Transforms a token count into text.
 * @returns For example `1.2k`, `183k` or `1.8M`.
 */
export function transformTokenCount(count: number): string {
  return createCountTransformer(TOKEN_COUNT_RULES)(count);
}
