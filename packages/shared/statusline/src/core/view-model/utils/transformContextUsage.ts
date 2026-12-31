import type { ContextUsage } from "../../data-model/index.ts";
import { CONTEXT_SNAPSHOT_KIND } from "../../constants.ts";
import type { ContextSnapshot } from "../../types.ts";
import { CONTEXT_ICON } from "../constants.ts";
import type { ContextView } from "../types.ts";
import { transformContextCapacity } from "./transformContextCapacity.ts";

/** Picks the circle that matches the percent, one step per 25%, from empty to full. */
function getContextIcon(percent: number): string {
  const step = Math.round(percent / CONTEXT_ICON.STEP_PERCENT);
  const index = Math.min(CONTEXT_ICON.LEVELS.length - 1, Math.max(0, step));

  return CONTEXT_ICON.LEVELS[index] as string;
}

/**
 * Turns the context into text: `<used>/<window> <circle><percent>` when it is known.
 * @param context The context of the snapshot, which holds the tokens and the window.
 * @param usage What was computed from the same context, which holds the percent and the level of a known context.
 * @returns For example `43k/82k ◑52.4%`, `∅/82k` while the tokens are unknown, or `∅/∅` without a context. Only a known context has a level.
 * @throws When the context is known and the usage has another case.
 */
export function transformContextUsage(context: ContextSnapshot, usage: ContextUsage): ContextView {
  const unknown = CONTEXT_ICON.UNKNOWN;

  switch (context.kind) {
    case CONTEXT_SNAPSHOT_KIND.UNAVAILABLE:
      return { kind: context.kind, text: `${unknown}/${unknown}` };
    case CONTEXT_SNAPSHOT_KIND.UNKNOWN:
      return {
        kind: context.kind,
        text: `${unknown}/${transformContextCapacity(context.contextWindow)}`
      };
    case CONTEXT_SNAPSHOT_KIND.KNOWN: {
      if (usage.kind !== CONTEXT_SNAPSHOT_KIND.KNOWN) {
        throw new Error(`The context is known but its usage is ${usage.kind}`);
      }

      const used = `${transformContextCapacity(context.tokens)}/${transformContextCapacity(context.contextWindow)}`;
      const percent = `${getContextIcon(usage.percentUsed)}${usage.percentUsed.toFixed(1)}%`;

      return { kind: context.kind, text: `${used} ${percent}`, level: usage.level };
    }
    default:
      return context satisfies never;
  }
}
