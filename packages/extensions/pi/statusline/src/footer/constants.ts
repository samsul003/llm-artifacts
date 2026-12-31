import type { ThemeColor } from "@earendil-works/pi-coding-agent";

/** The color palette the footer writes for the colors it sets itself: indexed 256-color codes. */
export const TERMINAL_COLOR_MODE = "256color";

/** The colors of the user's Pi theme that the footer uses, so it follows that theme. */
export const THEME_COLOR = {
  /** The role plain. */
  TEXT: "text",
  /** The role muted. */
  MUTED: "muted"
} as const satisfies Record<string, ThemeColor>;
