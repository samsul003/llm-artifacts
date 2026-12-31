import { CONTEXT_USAGE_KIND } from "../constants.ts";
import type { ContextUsage, ContextWindowUsage } from "../types.ts";

/**
 * Turns the context a harness reports into a usage whose kind says what is known.
 * @returns `unavailable` without usage, `unknown` while the token count is null or missing, `known` otherwise.
 */
export function normalizeContextUsage(usage?: ContextWindowUsage): ContextUsage {
  if (!usage) return { kind: CONTEXT_USAGE_KIND.UNAVAILABLE };

  const { tokens, contextWindow: capacity } = usage;

  if (typeof tokens !== "number") return { kind: CONTEXT_USAGE_KIND.UNKNOWN, capacity };

  return { kind: CONTEXT_USAGE_KIND.KNOWN, tokens, capacity };
}
