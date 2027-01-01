import type { CONTEXT_SNAPSHOT_KIND } from "./constants.ts";

/** The tokens of one request, or the sum of several, by kind. */
export type TokenUsage = {
  input: number;
  output: number;
  cacheRead: number;
  cacheWrite: number;
};

/** One rate limit window of a host, as a share of its allowance. */
export type RateLimit = {
  label: string;
  percentUsed: number;
};

/** A context whose window is known and whose tokens are not reported yet. */
export type ContextUnknown = {
  kind: typeof CONTEXT_SNAPSHOT_KIND.UNKNOWN;
  contextWindow: number;
};

/** A context whose window and tokens are both reported. */
export type ContextKnown = {
  kind: typeof CONTEXT_SNAPSHOT_KIND.KNOWN;
  contextWindow: number;
  tokens: number;
};

/** The context of a host: exactly one of three cases, so no field is `null` to mean unknown. */
export type ContextSnapshot =
  { kind: typeof CONTEXT_SNAPSHOT_KIND.UNAVAILABLE } | ContextUnknown | ContextKnown;

/** What a host reports about a session, filled by `buildSnapshot` and read by the first stage of the pipeline. */
export type StatuslineSnapshot = {
  directory: string;
  /** Null when there is none. */
  branch: string | null;
  /** Null when there is none. */
  model: string | null;
  /** Null when the host has no price, and never 0. */
  cost: number | null;
  /** Null when the host has none, true when the host compacts the context by itself. */
  autoCompaction: boolean | null;
  /** One per request, in order, and empty when there are none. */
  usages: TokenUsage[];
  context: ContextSnapshot;
  /** Empty when there are none. */
  rateLimits: RateLimit[];
};
