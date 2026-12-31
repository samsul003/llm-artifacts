import type { ThemeColor } from "@earendil-works/pi-coding-agent";
import type { FOOTER_COLOR_KIND } from "./constants.ts";

/** Paints text in a theme color. */
export type ThemeColorizer = (color: ThemeColor, text: string) => string;

/** The two ways to paint footer text, chosen by the kind of a segment's color. */
export type Painter = {
  /** Paints in a hex color. */
  hex: (hex: string, text: string) => string;
  /** Paints in a color of the user's Pi theme. */
  theme: ThemeColorizer;
};

/** The color of a footer segment, as data. */
export type FooterColor =
  | { kind: typeof FOOTER_COLOR_KIND.HEX; hex: string }
  | { kind: typeof FOOTER_COLOR_KIND.THEME; name: ThemeColor };

/** One part of the footer: its text, or null when there is none to show, and its color. */
export type Segment = {
  text: string | null;
  color: FooterColor;
};

export type FillRowOptions = {
  left: string;
  right: string;
  /** Columns the row may use. */
  width: number;
};

export type RenderFooterOptions = {
  /** Columns the footer line may use. */
  width: number;
  /** Whether Pi compacts the context by itself. */
  autoCompaction: boolean;
  /** Paints text in a theme color, so the footer follows the user's Pi theme. */
  colorize: ThemeColorizer;
};
