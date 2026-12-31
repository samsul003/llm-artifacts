import type { CreateCountTransformerOptions } from "./types.ts";

/** Icons of the token and cache texts. */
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

/** Shows whether a host compacts the context by itself. */
export const COMPACTION_ICON = {
  /** Auto-compaction is on. */
  AUTO: "▶",
  /** Auto-compaction is off, so compaction is manual. */
  MANUAL: "⏸"
} as const;

/** What shows the context usage. */
export const CONTEXT_ICON = {
  /** Circles that fill with the usage, from empty to full. */
  LEVELS: ["○", "◔", "◑", "◕", "●"],
  /** Usage, in percent, that moves the icon to the next circle. */
  STEP_PERCENT: 25,
  /** Shown in place of a context size or token count that is not known. */
  UNKNOWN: "∅"
} as const;

/** Token counts: one decimal below 100k, none from 100k, and `M` keeps its decimal, so `99.9k` is followed by `100k`. */
export const TOKEN_COUNT_RULES: CreateCountTransformerOptions = {
  units: [
    { from: 1_000_000, suffix: "M", decimals: [{ from: 1_000_000, digits: 1 }] },
    {
      from: 1_000,
      suffix: "k",
      decimals: [
        { from: 1_000, digits: 1 },
        { from: 100_000, digits: 0 }
      ]
    }
  ],
  dropZeroDecimal: false
};

/** Context capacities: whole thousands, and `M` with one decimal that is dropped when it is zero. */
export const CONTEXT_CAPACITY_RULES: CreateCountTransformerOptions = {
  units: [
    { from: 1_000_000, suffix: "M", decimals: [{ from: 1_000_000, digits: 1 }] },
    { from: 1_000, suffix: "k", decimals: [{ from: 1_000, digits: 0 }] }
  ],
  dropZeroDecimal: true
};

/** The currency of the cost text: the currency of the Claude Code engine and of Pi's telemetry. */
export const COST_CURRENCY = "USD";

/** The `Intl.NumberFormat` style of the cost text, a number with the symbol of a currency. */
export const COST_NUMBER_STYLE = "currency";
