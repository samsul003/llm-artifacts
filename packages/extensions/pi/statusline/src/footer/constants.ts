/** The color palette the footer writes for the colors it sets itself: indexed 256-color codes. */
export const TERMINAL_COLOR_MODE = "256color";

/** How a footer segment is painted. */
export const FOOTER_COLOR_KIND = {
  /** A hex color, whatever the user's Pi theme is. */
  HEX: "hex",
  /** A color of the user's Pi theme. */
  THEME: "theme"
} as const;

/** Shows whether Pi compacts the context by itself. */
export const COMPACTION_ICON = {
  /** Auto-compaction is on. */
  AUTO: "▶",
  /** Auto-compaction is off, so compaction is manual. */
  MANUAL: "⏸"
} as const;
