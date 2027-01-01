import { LEVEL, type StatuslineViewModel } from "../core/index.ts";
import type { ColorTable, RowTheme } from "./types.ts";

/** The meaning of a style that is not a level: what a text is. */
export const ROLE = {
  PLAIN: "plain",
  MUTED: "muted",
  FOLDER: "folder",
  MODEL: "model"
} as const;

/** What decides the style of a span. */
export const STYLE_KIND = {
  /** A role, such as plain or muted. */
  ROLE: "role",
  /** A fixed level. */
  LEVEL: "level",
  /** The level that comes with the text in the view model. Only a theme uses it, and `buildRow` resolves it into a level. */
  VALUE_LEVEL: "valueLevel"
} as const;

/** What decides how a host colors a span. */
export const SPAN_COLOR_KIND = {
  /** The text color of the host. */
  PLAIN: "plain",
  /** The dimmed text color of the host. */
  MUTED: "muted",
  /** A hex color that the library resolved. */
  HEX: "hex"
} as const;

/** The sides of the row. */
export const SIDE = {
  LEFT: "left",
  RIGHT: "right"
} as const;

/** The fields of the view model that a theme places. */
export const VIEW_FIELD = {
  FOLDER: "folder",
  BRANCH: "branch",
  MODEL: "model",
  TOKENS: "tokens",
  CACHE: "cache",
  COST: "cost",
  CONTEXT: "context",
  COMPACTION: "compaction",
  RATE_LIMITS: "rateLimits"
} as const;

/** The fields that are one text, and where to read it in the view model. */
export const TEXT_OF_FIELD = {
  [VIEW_FIELD.FOLDER]: view => view.folder,
  [VIEW_FIELD.BRANCH]: view => view.branch,
  [VIEW_FIELD.MODEL]: view => view.model,
  [VIEW_FIELD.TOKENS]: view => view.tokens,
  [VIEW_FIELD.CACHE]: view => view.cache,
  [VIEW_FIELD.COST]: view => view.cost,
  [VIEW_FIELD.COMPACTION]: view => view.compaction
} satisfies Record<string, (view: StatuslineViewModel) => string | null>;

/** The cases of the field `context` that a theme styles: a known context, or a plain one that is unavailable or unknown. */
export const CONTEXT_CASE = {
  KNOWN: "known",
  PLAIN: "plain"
} as const;

/** The colors that both statuslines draw today. */
export const DEFAULT_COLOR_TABLE: ColorTable = {
  folder: "#afafff",
  model: "#87d7ff",
  levels: {
    [LEVEL.LOW]: "#87d787",
    [LEVEL.MEDIUM]: "#afd75f",
    [LEVEL.HIGH]: "#ffd75f",
    [LEVEL.CRITICAL]: "#ff8700",
    [LEVEL.FULL]: "#ff5f5f"
  }
};

/** The look that both statuslines have today. A new look is a new theme, and the data does not change. */
export const DEFAULT_ROW_THEME: RowTheme = {
  name: "default",
  segmentGap: 1,
  colors: DEFAULT_COLOR_TABLE,
  placements: [
    {
      field: VIEW_FIELD.FOLDER,
      side: SIDE.LEFT,
      position: 1,
      styles: [{ span: 1, kind: STYLE_KIND.ROLE, role: ROLE.FOLDER }]
    },
    {
      field: VIEW_FIELD.BRANCH,
      side: SIDE.LEFT,
      position: 2,
      styles: [{ span: 1, kind: STYLE_KIND.ROLE, role: ROLE.PLAIN }]
    },
    {
      field: VIEW_FIELD.MODEL,
      side: SIDE.LEFT,
      position: 3,
      styles: [{ span: 1, kind: STYLE_KIND.ROLE, role: ROLE.MODEL }]
    },
    {
      field: VIEW_FIELD.TOKENS,
      side: SIDE.RIGHT,
      position: 1,
      styles: [{ span: 1, kind: STYLE_KIND.ROLE, role: ROLE.PLAIN }]
    },
    {
      field: VIEW_FIELD.CACHE,
      side: SIDE.RIGHT,
      position: 2,
      styles: [{ span: 1, kind: STYLE_KIND.ROLE, role: ROLE.MUTED }]
    },
    {
      field: VIEW_FIELD.COST,
      side: SIDE.RIGHT,
      position: 3,
      styles: [{ span: 1, kind: STYLE_KIND.ROLE, role: ROLE.PLAIN }]
    },
    {
      field: VIEW_FIELD.CONTEXT,
      side: SIDE.RIGHT,
      position: 4,
      styles: [
        { span: 1, contextCase: CONTEXT_CASE.KNOWN, kind: STYLE_KIND.VALUE_LEVEL },
        // Today both hosts draw an unavailable or unknown context in the color of level low
        { span: 1, contextCase: CONTEXT_CASE.PLAIN, kind: STYLE_KIND.LEVEL, level: LEVEL.LOW }
      ]
    },
    {
      field: VIEW_FIELD.COMPACTION,
      side: SIDE.RIGHT,
      position: 5,
      styles: [{ span: 1, kind: STYLE_KIND.ROLE, role: ROLE.PLAIN }]
    },
    {
      field: VIEW_FIELD.RATE_LIMITS,
      side: SIDE.RIGHT,
      position: 6,
      styles: [
        { span: 1, kind: STYLE_KIND.ROLE, role: ROLE.PLAIN },
        { span: 2, kind: STYLE_KIND.VALUE_LEVEL }
      ]
    }
  ]
};
