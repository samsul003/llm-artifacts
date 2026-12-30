import { CONTEXT_USAGE_ICON } from "../constants/index.ts";
import type { ContextWindowUsage } from "../types/index.ts";
import { formatContextSize } from "./formatContextSize.ts";
import { getContextUsageIcon } from "./getContextUsageIcon.ts";
import { getContextUsagePercent } from "./getContextUsagePercent.ts";

/**
 * Formats the context as `<used>/<window> <circle><percent>`.
 * @returns For example `43k/82k ◑52.5%`, or `∅/82k` while the token count is unknown.
 */
export function formatContextUsage(usage?: ContextWindowUsage): string {
  if (!usage) return `${CONTEXT_USAGE_ICON.UNKNOWN}/${CONTEXT_USAGE_ICON.UNKNOWN}`;

  const { tokens, contextWindow } = usage;
  const percent = getContextUsagePercent(usage);
  const window = formatContextSize(contextWindow);

  if (typeof tokens !== "number" || percent === null) {
    return `${CONTEXT_USAGE_ICON.UNKNOWN}/${window}`;
  }

  return `${formatContextSize(tokens)}/${window} ${getContextUsageIcon(percent)}${percent.toFixed(1)}%`;
}
