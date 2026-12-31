import type { SessionTokenUsage } from "@llm-artifacts/statusline-core";

/** What `$.session.usage()` reports. */
export type SessionUsageSnapshot = {
  /** `tokens` is missing until a response reports it. */
  context: { tokens?: number; window: number };
  rateLimits: { kind: string; percentUsed: number }[];
  /** Missing when the engine gives no cost, for example without a price for the model. */
  cost?: { usd: number };
};

export type TransformSessionToFactsOptions = {
  /** Working directory of the session. */
  cwd: string;
  /** The model as `$.session.model()` reports it. */
  model: string;
  /** Token usage of each model request, in order. */
  usages: SessionTokenUsage[];
  snapshot: SessionUsageSnapshot;
};
