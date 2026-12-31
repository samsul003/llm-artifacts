import type { CONTEXT_USAGE_KIND, CONTEXT_USAGE_LEVEL } from "./constants.ts";

/** Tokens in use and the size of the context window, as a harness reports them. `tokens` is missing until a response reports it. */
export type ContextWindowUsage = {
  tokens?: number | null;
  contextWindow: number;
};

/** What is known about the context usage: nothing, only the capacity, or the tokens in use as well. */
export type ContextUsage =
  | { kind: typeof CONTEXT_USAGE_KIND.UNAVAILABLE }
  | { kind: typeof CONTEXT_USAGE_KIND.UNKNOWN; capacity: number }
  | { kind: typeof CONTEXT_USAGE_KIND.KNOWN; tokens: number; capacity: number };

/** A usage whose token count and capacity are both known. */
export type KnownContextUsage = Extract<ContextUsage, { kind: typeof CONTEXT_USAGE_KIND.KNOWN }>;

/** How full the context window is, from `getContextUsageLevel`. */
export type ContextUsageLevel = (typeof CONTEXT_USAGE_LEVEL)[keyof typeof CONTEXT_USAGE_LEVEL];
