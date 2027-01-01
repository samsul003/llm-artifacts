import { describe, expect, it } from "vitest";
import { LEVEL } from "../constants.ts";
import { enrichLevel } from "./enrichLevel.ts";

describe("enrichLevel", () => {
  it.each([
    [0, LEVEL.LOW],
    [25, LEVEL.LOW],
    [25.1, LEVEL.MEDIUM],
    [50, LEVEL.MEDIUM],
    [50.1, LEVEL.HIGH],
    [75, LEVEL.HIGH],
    [75.1, LEVEL.CRITICAL],
    [99.9, LEVEL.CRITICAL],
    [100, LEVEL.FULL],
    [130, LEVEL.FULL]
  ])("rates %s percent as %s", (percent, level) => {
    expect(enrichLevel(percent)).toBe(level);
  });
});
