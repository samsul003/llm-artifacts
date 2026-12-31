import type { SessionTokenUsage } from "../types.ts";

/**
 * Adds the tokens of one more usage to a total, kind by kind. Adding `ZERO_TOKEN_USAGE` changes nothing, and the grouping of several additions does not matter.
 * @returns The sum, as a new object.
 */
export function addTokenUsage(
  total: SessionTokenUsage,
  usage: SessionTokenUsage
): SessionTokenUsage {
  const {
    input: totalInput,
    output: totalOutput,
    cacheRead: totalCacheRead,
    cacheWrite: totalCacheWrite
  } = total;
  const { input, output, cacheRead, cacheWrite } = usage;

  return {
    input: totalInput + input,
    output: totalOutput + output,
    cacheRead: totalCacheRead + cacheRead,
    cacheWrite: totalCacheWrite + cacheWrite
  };
}
