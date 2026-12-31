import type { CONTEXT_SNAPSHOT_KIND } from "../constants.ts";
import type { RateLimit, StatuslineSnapshot, TokenUsage } from "../types.ts";
import type { LEVEL } from "./constants.ts";

/** How full a share of an allowance is, from the shared scale. */
export type Level = (typeof LEVEL)[keyof typeof LEVEL];

/** The share of the context window in use and its level, which only a known context has. */
export type ContextLevel = {
  /** Tokens over the window, above 100 when the context has overflowed. */
  percentUsed: number;
  level: Level;
};

/** The context of the snapshot with what is computed from it: only the case `known` holds a level. */
export type ContextUsage =
  | { kind: typeof CONTEXT_SNAPSHOT_KIND.UNAVAILABLE }
  | { kind: typeof CONTEXT_SNAPSHOT_KIND.UNKNOWN }
  | ({ kind: typeof CONTEXT_SNAPSHOT_KIND.KNOWN } & ContextLevel);

/** A rate limit of the snapshot with the level of its percent. */
export type RateLimitLevel = {
  limit: RateLimit;
  level: Level;
};

/** The snapshot with every value computed from it, before any display text. */
export type StatuslineDataModel = {
  snapshot: StatuslineSnapshot;
  /** The sum of `snapshot.usages`, zero when there are none. */
  totals: TokenUsage;
  /** The last part of `snapshot.directory`. */
  folder: string;
  /** `snapshot.model` without provider and weight-format tags, or null when there is none. */
  modelName: string | null;
  /** Cache read over all the input tokens of `totals`, from 0 to 100. */
  cacheHitPercent: number;
  /** Same case as `snapshot.context`. */
  context: ContextUsage;
  /** One per entry of `snapshot.rateLimits`. */
  rateLimitLevels: RateLimitLevel[];
};
