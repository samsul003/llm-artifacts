import type { Dollar } from "claude-code";

/** The Ink components the engine hands out for one render. */
export type StatusLineComponents = ReturnType<Dollar["ui"]["resolve"]>;

export type RenderStatusLineOptions = StatusLineComponents & {
  /** Columns the line may use. */
  columns: number;
};
