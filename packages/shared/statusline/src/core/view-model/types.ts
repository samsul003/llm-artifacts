import type { CONTEXT_SNAPSHOT_KIND } from "../constants.ts";
import type { Level } from "../data-model/index.ts";

/** How `createCountTransformer` shortens a count. */
export type CreateCountTransformerOptions = {
  /**
   * Largest unit first. A unit such as `k` is shown from `from`, and the last decimal step that a count reaches sets its decimals.
   */
  units: {
    from: number;
    suffix: string;
    decimals: { from: number; digits: number }[];
  }[];
  /** Drop a decimal that is zero, so `1.0M` becomes `1M`. */
  dropZeroDecimal: boolean;
};

/** A text with the level its color is looked up by. */
export type LeveledText = {
  text: string;
  level: Level;
};

/** The text of a context with no level: unavailable or unknown. */
export type ContextPlainView = {
  kind: typeof CONTEXT_SNAPSHOT_KIND.UNAVAILABLE | typeof CONTEXT_SNAPSHOT_KIND.UNKNOWN;
  text: string;
};

/** The context as a text: exactly one of three cases, so a level exists only when the context is known. */
export type ContextView =
  ContextPlainView | ({ kind: typeof CONTEXT_SNAPSHOT_KIND.KNOWN } & LeveledText);

/** A rate limit as a label and a leveled value, such as `5h` and `80%`. */
export type RateLimitView = {
  label: string;
  value: LeveledText;
};

/** The ready-to-draw texts of the status line, flat, with no color: a renderer looks the color up by meaning and level. */
export type StatuslineViewModel = {
  folder: string;
  /** Null when there is none. */
  branch: string | null;
  /** Null when there is none. */
  model: string | null;
  /** Input and output tokens, for example `↑57.1k ↓45.0k`. */
  tokens: string;
  /** Cache read tokens and cache hit, for example `♻2.1M ✔97.4%`. */
  cache: string;
  /** The cost, for example `~$0.42`, or null when there is none to show. */
  cost: string | null;
  /** `▶` when the host compacts by itself, `⏸` when it does not, or null when it has none. */
  compaction: string | null;
  context: ContextView;
  rateLimits: RateLimitView[];
};
