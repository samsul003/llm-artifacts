import { parseColor, styleText } from "@earendil-works/pi-tui";
import { TERMINAL_COLOR_MODE } from "../constants.ts";
import type { Painter, ThemeColorizer } from "../types.ts";

/**
 * Builds the painter of the footer: hex colors are written as 256-color codes, and theme colors go through the colorizer Pi hands out.
 */
export function createPainter(colorize: ThemeColorizer): Painter {
  return {
    hex: (hex, text) => styleText(text, { fg: parseColor(hex) }, TERMINAL_COLOR_MODE),
    theme: colorize
  };
}
