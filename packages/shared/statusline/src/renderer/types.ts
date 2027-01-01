import type { Level } from "../core/index.ts";
import type {
  CONTEXT_CASE,
  ROLE,
  SIDE,
  SPAN_COLOR_KIND,
  STYLE_KIND,
  VIEW_FIELD
} from "./constants.ts";

/** What a text is, for the styles that are not a level. */
export type Role = (typeof ROLE)[keyof typeof ROLE];

/** A side of the row. */
export type Side = (typeof SIDE)[keyof typeof SIDE];

/** A field of the view model that a theme places. */
export type ViewField = (typeof VIEW_FIELD)[keyof typeof VIEW_FIELD];

/** A case of the field `context` that a theme styles. */
export type ContextCase = (typeof CONTEXT_CASE)[keyof typeof CONTEXT_CASE];

/** The style of a text by its role. */
export type RoleStyle = { role: Role };

/** The style of a text by a level. */
export type LevelStyle = { level: Level };

/** How a span is styled in a row: by a role or by a level. No color is stored, because a renderer looks it up. */
export type UISegmentStyle =
  ({ kind: typeof STYLE_KIND.ROLE } & RoleStyle) | ({ kind: typeof STYLE_KIND.LEVEL } & LevelStyle);

/** The color of a span as a host applies it: the host's own plain or muted color, or a hex color. */
export type SpanColor =
  | { kind: typeof SPAN_COLOR_KIND.PLAIN }
  | { kind: typeof SPAN_COLOR_KIND.MUTED }
  | { kind: typeof SPAN_COLOR_KIND.HEX; hex: string };

/** A run of text with one style, which is never empty. */
export type UISpan = {
  text: string;
  style: UISegmentStyle;
};

/** One visible piece of the row, with at least one span, such as `5h:` and `14%` of a rate limit. */
export type UISegment = {
  spans: [UISpan, ...UISpan[]];
};

/** The row that every host paints: the segments of each side, in order. */
export type StatuslineRow = {
  left: UISegment[];
  right: UISegment[];
};

/** How one span of a field is styled in a theme. The kind `valueLevel` takes the level that comes with the text. */
export type FieldStyle = {
  /** Which span of the segment: 1 for every field but a rate limit, whose label is 1 and whose value is 2. */
  span: number;
  /** Only for the field `context`. */
  contextCase?: ContextCase;
} & (
  | ({ kind: typeof STYLE_KIND.ROLE } & RoleStyle)
  | ({ kind: typeof STYLE_KIND.LEVEL } & LevelStyle)
  | { kind: typeof STYLE_KIND.VALUE_LEVEL }
);

/** Where a field goes in the row and how its spans are styled. */
export type FieldPlacement = {
  field: ViewField;
  side: Side;
  /** The order within the side. */
  position: number;
  styles: FieldStyle[];
};

/** The hex colors, by meaning and by level. */
export type ColorTable = {
  folder: string;
  model: string;
  levels: Record<Level, string>;
};

/** The look of the row: placement, style and colors. A new look is a new theme. */
export type RowTheme = {
  name: string;
  /** Spaces between two segments of a side. */
  segmentGap: number;
  placements: FieldPlacement[];
  colors: ColorTable;
};

/** What depends on the host when the row is painted, where `Output` is what the host draws with: a string in Pi, an Ink node in Claude Code. */
export type HostPainter<Output> = {
  /** Paints a text in one color. */
  paintText: (text: string, color: SpanColor) => Output;
  /** Joins the spans of one segment, with no space between them. */
  joinSpans: (spans: Output[]) => Output;
  /** Joins the segments of one side, with the gap between two segments. */
  joinSegments: (segments: Output[], gap: number) => Output;
  /** Puts the left side and the right side in one row. */
  placeSides: (left: Output, right: Output) => Output;
};

/** What `paintRow` needs besides the row. */
export type PaintRowOptions<Output> = {
  painter: HostPainter<Output>;
  /** The look of the row: the gap between segments and the hex colors. */
  theme: RowTheme;
};
