import type { CONTEXT_USAGE_LEVEL } from "../constants/index.ts";

/** How full the context window is, from `getContextUsageLevel`. */
export type ContextUsageLevel = (typeof CONTEXT_USAGE_LEVEL)[keyof typeof CONTEXT_USAGE_LEVEL];
