import { FOOTER_COLOR_KIND } from "../constants.ts";
import type { FooterColor, Painter, Segment } from "../types.ts";

/** Paints the text the way the kind of its color says. */
function paint(text: string, color: FooterColor, painter: Painter): string {
  switch (color.kind) {
    case FOOTER_COLOR_KIND.HEX:
      return painter.hex(color.hex, text);
    case FOOTER_COLOR_KIND.THEME:
      return painter.theme(color.name, text);
    default:
      color satisfies never;

      return text;
  }
}

/**
 * Paints each segment that has text and joins them with a space.
 * @returns The joined text, which is empty when no segment has text.
 */
export function renderSegments(segments: Segment[], painter: Painter): string {
  return segments
    .flatMap(({ text, color }) => (text ? [paint(text, color, painter)] : []))
    .join(" ");
}
