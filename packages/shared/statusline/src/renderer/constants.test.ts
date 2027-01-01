import { describe, expect, it } from "vitest";
import { LEVEL } from "../core/index.ts";
import { DEFAULT_COLOR_TABLE, DEFAULT_ROW_THEME, VIEW_FIELD } from "./constants.ts";

describe("DEFAULT_ROW_THEME", () => {
  it("places every field of the view model exactly once", () => {
    const placed = DEFAULT_ROW_THEME.placements.map(({ field }) => field);

    expect([...placed].sort()).toEqual(Object.values(VIEW_FIELD).sort());
  });

  it("has a gap of one space between the segments", () => {
    expect(DEFAULT_ROW_THEME.segmentGap).toBe(1);
  });

  it("uses the colors the statuslines draw today", () => {
    expect(DEFAULT_COLOR_TABLE).toEqual({
      folder: "#afafff",
      model: "#87d7ff",
      levels: {
        [LEVEL.LOW]: "#87d787",
        [LEVEL.MEDIUM]: "#afd75f",
        [LEVEL.HIGH]: "#ffd75f",
        [LEVEL.CRITICAL]: "#ff8700",
        [LEVEL.FULL]: "#ff5f5f"
      }
    });
  });
});
