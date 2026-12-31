import type { ThemeColor } from "@earendil-works/pi-coding-agent";
import type { ColorTable, RowTheme } from "@llm-artifacts/statusline";

/** Paints text in a theme color. */
export type ThemeColorizer = (color: ThemeColor, text: string) => string;

/** The two ways to paint footer text, chosen by the kind of a segment's color. */
export type Painter = {
  /** Paints in a hex color. */
  hex: (hex: string, text: string) => string;
  /** Paints in a color of the user's Pi theme. */
  theme: ThemeColorizer;
};

export type PaintSpanOptions = {
  painter: Painter;
  /** The hex colors of the theme, for the roles folder and model and for the levels. */
  colors: ColorTable;
};

export type FillRowOptions = {
  left: string;
  right: string;
  /** Columns the row may use. */
  width: number;
};

export type PaintRowOptions = {
  /** Columns the footer line may use. */
  width: number;
  /** The look of the row: the gap between segments and the hex colors. */
  theme: RowTheme;
  /** Paints text in a theme color, so the footer follows the user's Pi theme. */
  colorize: ThemeColorizer;
};
