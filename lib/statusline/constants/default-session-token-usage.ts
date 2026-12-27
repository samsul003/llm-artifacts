import type { SessionTokenUsage } from "../types/index.ts";

/** The token usage of a session that has not sent anything yet. */
export const DEFAULT_SESSION_TOKEN_USAGE: Readonly<SessionTokenUsage> = {
  input: 0,
  output: 0,
  cacheRead: 0,
  cacheWrite: 0,
};
