import type { StatuslineRow, UISegment } from "@llm-artifacts/statusline";
import type { PaintRowOptions, PaintSpanOptions } from "./types.ts";
import { createPainter, fillRow, paintSpan } from "./utils/index.ts";

/** The spans of a segment are joined with no space, and the segments with the gap of the theme. */
function paintSegments(segments: UISegment[], gap: number, options: PaintSpanOptions): string {
  return segments
    .map(({ spans }) => spans.map(span => paintSpan(span, options)).join(""))
    .join(" ".repeat(gap));
}

/**
 * Paints the shared row as the Pi footer line: the left segments on the left, the right segments on the right edge.
 * @returns The line, cut to the width.
 */
export function paintRow(row: StatuslineRow, options: PaintRowOptions): string {
  const { width, theme, colorize } = options;
  const spanOptions = { painter: createPainter(colorize), colors: theme.colors };

  return fillRow({
    left: paintSegments(row.left, theme.segmentGap, spanOptions),
    right: paintSegments(row.right, theme.segmentGap, spanOptions),
    width
  });
}
