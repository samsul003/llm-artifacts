import { CONTEXT_SNAPSHOT_KIND } from "../../constants.ts";
import type { ContextSnapshot } from "../../types.ts";
import type { ContextUsage } from "../types.ts";
import { enrichLevel } from "./enrichLevel.ts";

/**
 * Computes the share of the context window in use and rates it.
 * @returns The same case as the context, with a percent and a level only for a known context.
 */
export function enrichContext(context: ContextSnapshot): ContextUsage {
  switch (context.kind) {
    case CONTEXT_SNAPSHOT_KIND.UNAVAILABLE:
      return { kind: CONTEXT_SNAPSHOT_KIND.UNAVAILABLE };
    case CONTEXT_SNAPSHOT_KIND.UNKNOWN:
      return { kind: CONTEXT_SNAPSHOT_KIND.UNKNOWN };
    case CONTEXT_SNAPSHOT_KIND.KNOWN: {
      const percentUsed = (context.tokens / context.contextWindow) * 100;

      return {
        kind: CONTEXT_SNAPSHOT_KIND.KNOWN,
        percentUsed,
        level: enrichLevel(percentUsed)
      };
    }
    default:
      return context satisfies never;
  }
}
