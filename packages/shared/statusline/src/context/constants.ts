import type { ContextUsageLevel } from "./types.ts";

/** What is known about the context usage. */
export const CONTEXT_USAGE_KIND = {
  /** No usage at all, neither the tokens nor the capacity. */
  UNAVAILABLE: "unavailable",
  /** The capacity is known, the token count is not. */
  UNKNOWN: "unknown",
  /** Both the token count and the capacity are known. */
  KNOWN: "known"
} as const;

/** How full the context window is. */
export const CONTEXT_USAGE_LEVEL = {
  LOW: "low",
  MEDIUM: "medium",
  HIGH: "high",
  CRITICAL: "critical",
  FULL: "full"
} as const;

/** Text color of the context usage for each level, the same in every harness. */
export const CONTEXT_USAGE_LEVEL_COLOR: Record<ContextUsageLevel, string> = {
  [CONTEXT_USAGE_LEVEL.LOW]: "#87d787",
  [CONTEXT_USAGE_LEVEL.MEDIUM]: "#afd75f",
  [CONTEXT_USAGE_LEVEL.HIGH]: "#ffd75f",
  [CONTEXT_USAGE_LEVEL.CRITICAL]: "#ff8700",
  [CONTEXT_USAGE_LEVEL.FULL]: "#ff5f5f"
};

/** The levels that rise with the usage, from the share that must be exceeded: 25% is still low. Ascending. */
export const CONTEXT_USAGE_LEVEL_ABOVE = [
  { level: CONTEXT_USAGE_LEVEL.MEDIUM, above: 25 },
  { level: CONTEXT_USAGE_LEVEL.HIGH, above: 50 },
  { level: CONTEXT_USAGE_LEVEL.CRITICAL, above: 75 }
] as const;

/** Share of the context capacity, in percent, from which the usage is full. */
export const CONTEXT_USAGE_FULL_PERCENT = 100;

/** What shows the context usage. */
export const CONTEXT_USAGE_ICON = {
  /** Circles that fill with the usage, from empty to full. */
  LEVELS: ["○", "◔", "◑", "◕", "●"],
  /** Usage, in percent, that moves the icon to the next circle. */
  STEP_PERCENT: 25,
  /** Shown in place of a context size or token count that is not known. */
  UNKNOWN: "∅"
} as const;
