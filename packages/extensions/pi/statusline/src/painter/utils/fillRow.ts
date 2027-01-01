import { truncateToWidth, visibleWidth } from "@earendil-works/pi-tui";
import type { FillRowOptions } from "../types.ts";

/**
 * Puts the right side on the right edge of the row, with at least one space after the left side.
 * @returns The row, cut to the width.
 */
export function fillRow(options: FillRowOptions): string {
  const { left, right, width } = options;
  const gap = " ".repeat(Math.max(1, width - visibleWidth(left) - visibleWidth(right)));

  return truncateToWidth(left + gap + right, width);
}
