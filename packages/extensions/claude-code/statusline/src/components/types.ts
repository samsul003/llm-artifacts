import type { RowTheme, StatuslineRow, UISegment, UISpan } from "@llm-artifacts/statusline";
import type { Dollar } from "claude-code";

/** The Ink components the engine hands out for one render. */
export type StatusLineComponents = ReturnType<Dollar["ui"]["resolve"]>;

export type RenderOptions = StatusLineComponents & {
  /** Columns the line may use. */
  columns: number;
  /** The look of the row: the gap between segments and the hex colors. */
  theme: RowTheme;
};

export type PaintRowOptions = {
  row: StatuslineRow;
  options: RenderOptions;
};

export type PaintSegmentOptions = {
  segment: UISegment;
  options: RenderOptions;
};

export type PaintSpanOptions = {
  span: UISpan;
  options: RenderOptions;
};
