import type { ContextUsage, ContextUsageLevel, ContextWindowUsage } from "../context/index.ts";
import type { SessionTokenUsage } from "../tokens/index.ts";

/** One rate limit as a host reports it. */
export type RateLimitFact = {
  /** The window as it is shown, for example `5h`. */
  label: string;
  percentUsed: number;
};

/** What a harness hands to the pipeline: the raw data of a session, mapped by the harness adapter. */
export type Facts = {
  /** Path of the working directory, as the host reports it. */
  directory: string;
  /** Git branch, or null outside a repository. */
  branch: string | null;
  /** The model as the host names it, for example an id such as `unsloth/Qwen3.5-35B-A3B-GGUF:Q4_K_M`, or null when it has none. */
  model: string | null;
  /** Token usage of each model request, in order. */
  usages: SessionTokenUsage[];
  /** Estimated cost of the session in US dollars, or null when the host gives none. */
  cost: number | null;
  /** The context as the host reports it, or null when it reports none. */
  context: ContextWindowUsage | null;
  rateLimits: RateLimitFact[];
};

/** A rate limit with the level of its usage. */
export type RateLimitStat = RateLimitFact & { level: ContextUsageLevel };

/** The two stages of the pipeline. */
export type CreateStatusPipelineOptions = {
  /** Stage 1: facts to stats. */
  derive: (facts: Facts) => Stats;
  /** Stage 2: stats to display texts. */
  format: (stats: Stats) => StatusDisplay;
};

/** A display text with the level its color is looked up by. */
export type LeveledText = {
  text: string;
  level: ContextUsageLevel;
};

/** A rate limit as the renderer draws it: its label, and its percentage with a level. */
export type RateLimitDisplay = LeveledText & { label: string };

/** The ready-to-draw texts of the status line, from `formatStats`. A renderer only places and colors them. */
export type StatusDisplay = {
  folder: string;
  branch: string | null;
  model: string | null;
  /** Input and output tokens, for example `↑57.1k ↓45.0k`. */
  tokens: string;
  /** Cache read tokens and cache hit, for example `♻2.1M ✔97.4%`. */
  cache: string;
  /** The estimated cost, for example `~$0.42`, or null when there is none to show. */
  cost: string | null;
  context: LeveledText;
  rateLimits: RateLimitDisplay[];
};

/** The typed values derived from `Facts`, before any display text. */
export type Stats = {
  /** Name of the working directory, the last part of its path. */
  folder: string;
  branch: string | null;
  /** Name of the model, with no provider and no format tags, or null when the host gives none. */
  model: string | null;
  /** The sum of all the usages. */
  totals: SessionTokenUsage;
  /** Share of the input tokens read from the cache, from 0 to 100. */
  cacheHitPercent: number;
  cost: number | null;
  context: ContextUsage;
  contextLevel: ContextUsageLevel;
  rateLimits: RateLimitStat[];
};
