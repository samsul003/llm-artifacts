import type { ThemeColor } from "@earendil-works/pi-coding-agent";
import { DISPLAY_COLOR, type StatusDisplay } from "@llm-artifacts/statusline-core";
import { COMPACTION_ICON, FOOTER_COLOR_KIND } from "./constants.ts";
import type { RenderFooterOptions, Segment } from "./types.ts";
import { createPainter, fillRow, renderSegments } from "./utils/index.ts";

/** A segment in a hex color. */
function createHexSegment(text: string | null, hex: string): Segment {
  return { text, color: { kind: FOOTER_COLOR_KIND.HEX, hex } };
}

/** A segment in a color of the user's Pi theme. */
function createThemeSegment(text: string | null, name: ThemeColor): Segment {
  return { text, color: { kind: FOOTER_COLOR_KIND.THEME, name } };
}

/**
 * Draws the display as the Pi footer line: folder, branch and model on the left, the stats on the right edge.
 * @returns The line, cut to the width.
 */
export function renderFooter(display: StatusDisplay, options: RenderFooterOptions): string {
  const { folder, branch, model, tokens, cache, cost, context } = display;
  const { width, autoCompaction, colorize } = options;
  const painter = createPainter(colorize);

  return fillRow({
    left: renderSegments(
      [
        createHexSegment(folder, DISPLAY_COLOR.FOLDER),
        createThemeSegment(branch, "text"),
        createHexSegment(model, DISPLAY_COLOR.MODEL)
      ],
      painter
    ),
    right: renderSegments(
      [
        createThemeSegment(tokens, "text"),
        createThemeSegment(cache, "muted"),
        createThemeSegment(cost, "text"),
        createHexSegment(context.text, DISPLAY_COLOR.LEVEL[context.level]),
        createThemeSegment(autoCompaction ? COMPACTION_ICON.AUTO : COMPACTION_ICON.MANUAL, "text")
      ],
      painter
    ),
    width
  });
}
