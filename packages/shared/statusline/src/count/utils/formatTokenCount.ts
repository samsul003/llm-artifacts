import { TOKEN_COUNT_RULES } from "../constants.ts";
import { createCountFormatter } from "./createCountFormatter.ts";

/**
 * Formats a token count.
 * @returns For example `1.2k`, `183k` or `1.8M`.
 */
export function formatTokenCount(count: number): string {
  return createCountFormatter(TOKEN_COUNT_RULES)(count);
}
