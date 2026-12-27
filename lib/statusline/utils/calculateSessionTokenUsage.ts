import type { CalculateSessionTokenUsageOptions, SessionTokenUsage } from "../types/index.ts";

/**
 * Adds the tokens of one model request to the tokens a session has used so far.
 * @returns The new totals. `total` is not changed.
 */
export function calculateSessionTokenUsage({
  total,
  usage,
}: CalculateSessionTokenUsageOptions): SessionTokenUsage {
  const kinds = Object.keys(total) as (keyof SessionTokenUsage)[];

  return Object.fromEntries(
    kinds.map(kind => [kind, total[kind] + usage[kind]]),
  ) as SessionTokenUsage;
}
