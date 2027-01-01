import type { StatuslineViewModel } from "../core/index.ts";
import { SIDE } from "./constants.ts";
import type { RowTheme, Side, StatuslineRow, UISegment } from "./types.ts";
import { buildSegments } from "./utils/index.ts";

/** Makes the segments of one side: the fields the theme places there, in the order of their positions. */
function buildSide(view: StatuslineViewModel, theme: RowTheme, side: Side): UISegment[] {
  return theme.placements
    .filter(placement => placement.side === side)
    .toSorted((first, second) => first.position - second.position)
    .flatMap(placement => buildSegments(view, placement));
}

/**
 * Builds the row that every host paints: the fields of the view model, placed and styled by the theme, with no segment for a field that has no text.
 * @returns The row with the segments of the left and the right side.
 */
export function buildRow(view: StatuslineViewModel, theme: RowTheme): StatuslineRow {
  return {
    left: buildSide(view, theme, SIDE.LEFT),
    right: buildSide(view, theme, SIDE.RIGHT)
  };
}
