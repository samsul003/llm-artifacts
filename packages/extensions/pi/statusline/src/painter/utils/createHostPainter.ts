import { SPAN_COLOR_KIND, type HostPainter, type SpanColor } from "@llm-artifacts/statusline";
import { THEME_COLOR } from "../constants.ts";
import type { ColorPainter, CreateHostPainterOptions } from "../types.ts";
import { createColorPainter } from "./createColorPainter.ts";
import { fillRow } from "./fillRow.ts";

/** Paints text in a color of the library: plain and muted follow the Pi theme, a hex color is written as a 256-color code. */
function paintColor(painter: ColorPainter, text: string, color: SpanColor): string {
  switch (color.kind) {
    case SPAN_COLOR_KIND.PLAIN:
      return painter.theme(THEME_COLOR.TEXT, text);
    case SPAN_COLOR_KIND.MUTED:
      return painter.theme(THEME_COLOR.MUTED, text);
    case SPAN_COLOR_KIND.HEX:
      return painter.hex(color.hex, text);
    default:
      return color satisfies never;
  }
}

/**
 * Builds the painter of the Pi footer for one render, because the width and the theme colorizer come with each render.
 * @returns The painter that the library calls: strings, with the right side on the right edge and the line cut to the width.
 */
export function createHostPainter(options: CreateHostPainterOptions): HostPainter<string> {
  const { width, colorize } = options;
  const painter = createColorPainter(colorize);

  return {
    paintText: (text, color) => paintColor(painter, text, color),
    joinSpans: spans => spans.join(""),
    joinSegments: (segments, gap) => segments.join(" ".repeat(gap)),
    placeSides: (left, right) => fillRow({ left, right, width })
  };
}
