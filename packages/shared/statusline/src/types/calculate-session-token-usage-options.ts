import type { SessionTokenUsage } from "./session-token-usage.ts";

export type CalculateSessionTokenUsageOptions = {
  /** Tokens counted so far. */
  total: SessionTokenUsage;
  /** Tokens of one more model request. */
  usage: SessionTokenUsage;
};
