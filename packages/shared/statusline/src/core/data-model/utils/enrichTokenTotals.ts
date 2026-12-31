import type { TokenUsage } from "../../types.ts";
import { ZERO_TOKEN_USAGE } from "../constants.ts";

/** Adds the tokens of one more usage to a total, kind by kind, as a new object. */
function addTokenUsage(total: TokenUsage, usage: TokenUsage): TokenUsage {
  return {
    input: total.input + usage.input,
    output: total.output + usage.output,
    cacheRead: total.cacheRead + usage.cacheRead,
    cacheWrite: total.cacheWrite + usage.cacheWrite
  };
}

/**
 * Sums the usages of all the requests, kind by kind.
 * @returns The sum, which is zero when there are no usages.
 */
export function enrichTokenTotals(usages: TokenUsage[]): TokenUsage {
  return usages.reduce(addTokenUsage, ZERO_TOKEN_USAGE);
}
