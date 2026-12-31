import type { SessionTokenUsage } from "./types.ts";

/** The token usage of a session that has not sent anything yet. The neutral value of `addTokenUsage`. */
export const ZERO_TOKEN_USAGE: Readonly<SessionTokenUsage> = {
  input: 0,
  output: 0,
  cacheRead: 0,
  cacheWrite: 0
};

/** Icons of the token and cache stats. */
export const STATS_ICON = {
  /** Input tokens sent. */
  INPUT: "↑",
  /** Output tokens received. */
  OUTPUT: "↓",
  /** Input tokens read from the cache. */
  CACHE_READ: "♻",
  /** Share of the input tokens read from the cache. */
  CACHE_HIT: "✔"
} as const;
