import type { PaintRowOptions, StatuslineRow, UISegment } from "./types.ts";
import { resolveSpanColor } from "./utils/index.ts";

/** Paints the segments of one side: each span in its color, the spans of a segment joined, then the segments joined with the gap. */
function paintSide<Output>(segments: UISegment[], options: PaintRowOptions<Output>): Output {
  const { painter, theme } = options;

  return painter.joinSegments(
    segments.map(({ spans }) =>
      painter.joinSpans(
        spans.map(({ text, style }) =>
          painter.paintText(text, resolveSpanColor(style, theme.colors))
        )
      )
    ),
    theme.segmentGap
  );
}

/**
 * Paints the shared row through the painter of a host, so a host writes no walk over the row and no lookup of a color.
 * @returns What the host draws with, as the painter makes it.
 */
export function paintRow<Output>(row: StatuslineRow, options: PaintRowOptions<Output>): Output {
  return options.painter.placeSides(paintSide(row.left, options), paintSide(row.right, options));
}
