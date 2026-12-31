import { CONTEXT_USAGE_ICON, CONTEXT_USAGE_KIND } from "../constants.ts";
import type { ContextUsage } from "../types.ts";
import { formatContextCapacity } from "../../count/index.ts";
import { getContextUsageIcon } from "./getContextUsageIcon.ts";
import { getContextUsagePercent } from "./getContextUsagePercent.ts";

/**
 * Formats the context as `<used>/<capacity> <circle><percent>`.
 * @returns For example `43k/82k ◑52.5%`, `∅/82k` while the token count is unknown, or `∅/∅` without usage.
 */
export function formatContextUsage(usage: ContextUsage): string {
  const unknown = CONTEXT_USAGE_ICON.UNKNOWN;
  const unavailable = `${unknown}/${unknown}`;

  switch (usage.kind) {
    case CONTEXT_USAGE_KIND.UNKNOWN:
      return `${unknown}/${formatContextCapacity(usage.capacity)}`;
    case CONTEXT_USAGE_KIND.KNOWN: {
      const percent = getContextUsagePercent(usage);
      const used = `${formatContextCapacity(usage.tokens)}/${formatContextCapacity(usage.capacity)}`;

      return `${used} ${getContextUsageIcon(percent)}${percent.toFixed(1)}%`;
    }
    case CONTEXT_USAGE_KIND.UNAVAILABLE:
      return unavailable;
    default:
      usage satisfies never;

      return unavailable;
  }
}
