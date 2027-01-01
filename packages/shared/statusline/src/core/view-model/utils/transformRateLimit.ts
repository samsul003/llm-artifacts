import type { RateLimitLevel } from "../../data-model/index.ts";
import type { RateLimitView } from "../types.ts";

/**
 * Turns a rate limit into its label and a leveled value.
 * @returns For example the label `5h` and the value `14%` with its level.
 */
export function transformRateLimit({ limit, level }: RateLimitLevel): RateLimitView {
  return { label: limit.label, value: { text: `${Math.round(limit.percentUsed)}%`, level } };
}
