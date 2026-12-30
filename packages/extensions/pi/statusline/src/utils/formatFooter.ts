import { parseColor, styleText, truncateToWidth, visibleWidth } from "@earendil-works/pi-tui";
import {
  CONTEXT_USAGE_LEVEL_COLOR,
  CURRENCY,
  formatCacheUsage,
  formatContextUsage,
  formatCost,
  formatTokenUsage,
  getContextUsageLevel,
  getContextUsagePercent,
  STATUSLINE_COLOR
} from "../../../../../../lib/statusline/index.ts";
import {
  COMPACTION_ICON,
  MODEL_FORMAT_SUFFIX_REGEX,
  TERMINAL_COLOR_MODE
} from "../constants/index.ts";
import type { FormatFooterOptions } from "../types/index.ts";

/** Paints the text in a fixed hex color, whatever the user's Pi theme is. */
function paintText(text: string, color: string): string {
  return styleText(text, { fg: parseColor(color) }, TERMINAL_COLOR_MODE);
}

/** Drops the organisation before the last `/`, the quant after `:` and the format tags at the end, such as `-GGUF` or `-4bit`. */
function formatModelName(modelId: string): string {
  const [name = modelId] = modelId.split("/").pop()?.split(":") ?? [];

  return name.replace(MODEL_FORMAT_SUFFIX_REGEX, "");
}

/** The folder, the branch and the model, joined by a space. A part that is not known is left out. */
function formatLeft({
  folder,
  branch,
  modelId,
  colorize
}: Pick<FormatFooterOptions, "folder" | "branch" | "modelId" | "colorize">): string {
  let modelText = "";

  const folderText = paintText(folder, STATUSLINE_COLOR.FOLDER);
  const branchText = branch ? colorize("text", branch) : "";

  if (modelId) modelText = paintText(formatModelName(modelId), STATUSLINE_COLOR.MODEL);

  return [folderText, branchText, modelText].filter(Boolean).join(" ");
}

/** The tokens, the cache, the cost, the context usage and the compaction mode, joined by a space. A part that is not known is left out. */
function formatRight({
  totals,
  cost,
  context,
  autoCompaction,
  colorize
}: Pick<
  FormatFooterOptions,
  "totals" | "cost" | "context" | "autoCompaction" | "colorize"
>): string {
  const contextLevel = getContextUsageLevel(getContextUsagePercent(context));
  const compactionIcon = autoCompaction ? COMPACTION_ICON.AUTO : COMPACTION_ICON.MANUAL;
  const costText = formatCost({ amount: cost, currency: CURRENCY.USD });

  return [
    colorize("text", formatTokenUsage(totals)),
    colorize("muted", formatCacheUsage(totals)),
    costText && colorize("text", costText),
    paintText(formatContextUsage(context), CONTEXT_USAGE_LEVEL_COLOR[contextLevel]),
    colorize("text", compactionIcon)
  ]
    .filter(Boolean)
    .join(" ");
}

/**
 * Builds the footer line: folder, branch and model on the left, the stats on the right edge.
 * @returns The line, cut to `width`.
 */
export function formatFooter({
  width,
  folder,
  branch,
  modelId,
  totals,
  cost,
  context,
  autoCompaction,
  colorize
}: FormatFooterOptions): string {
  const left = formatLeft({ folder, branch, modelId, colorize });
  const right = formatRight({ totals, cost, context, autoCompaction, colorize });
  const gap = " ".repeat(Math.max(1, width - visibleWidth(left) - visibleWidth(right)));

  return truncateToWidth(left + gap + right, width);
}
