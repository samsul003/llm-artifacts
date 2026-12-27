import type { ContextUsageLevel } from "../types/index.ts";

/** How full the context window is. */
export const CONTEXT_USAGE_LEVEL = {
  LOW: "low",
  HIGH: "high",
  FULL: "full",
} as const;

/** Text color of the context usage for each level, the same in every harness. */
export const CONTEXT_USAGE_LEVEL_COLOR: Record<ContextUsageLevel, string> = {
  [CONTEXT_USAGE_LEVEL.LOW]: "#87d787",
  [CONTEXT_USAGE_LEVEL.HIGH]: "#ffd75f",
  [CONTEXT_USAGE_LEVEL.FULL]: "#ff5f5f",
};

/** Share of the context window, in percent, from which the usage counts as high or full. */
export const CONTEXT_USAGE_PERCENT = {
  HIGH: 60,
  FULL: 85,
} as const;

/** What shows the context usage. */
export const CONTEXT_USAGE_ICON = {
  /** Circles that fill with the usage, from empty to full. */
  LEVELS: ["○", "◔", "◑", "◕", "●"],
  /** Usage, in percent, that moves the icon to the next circle. */
  STEP_PERCENT: 25,
  /** Shown in place of a context size or token count that is not known. */
  UNKNOWN: "∅",
} as const;
