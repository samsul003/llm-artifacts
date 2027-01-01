import type { ThemeColor } from "@earendil-works/pi-coding-agent";

/** Paints text in a theme color. */
export type ThemeColorizer = (color: ThemeColor, text: string) => string;

/** The two ways to paint footer text, chosen by the kind of a segment's color. */
export type ColorPainter = {
  /** Paints in a hex color. */
  hex: (hex: string, text: string) => string;
  /** Paints in a color of the user's Pi theme. */
  theme: ThemeColorizer;
};

export type FillRowOptions = {
  left: string;
  right: string;
  /** Columns the row may use. */
  width: number;
};

export type CreateHostPainterOptions = {
  /** Columns the footer line may use. */
  width: number;
  /** Paints text in a theme color, so the footer follows the user's Pi theme. */
  colorize: ThemeColorizer;
};
