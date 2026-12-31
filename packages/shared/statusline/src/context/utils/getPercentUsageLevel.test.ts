import { describe, expect, it } from "vitest";
import { CONTEXT_USAGE_LEVEL } from "../constants.ts";
import { getPercentUsageLevel } from "./getPercentUsageLevel.ts";

describe("getPercentUsageLevel", () => {
  it.each([
    [0, CONTEXT_USAGE_LEVEL.LOW],
    [25, CONTEXT_USAGE_LEVEL.LOW],
    [25.1, CONTEXT_USAGE_LEVEL.MEDIUM],
    [50, CONTEXT_USAGE_LEVEL.MEDIUM],
    [50.1, CONTEXT_USAGE_LEVEL.HIGH],
    [75, CONTEXT_USAGE_LEVEL.HIGH],
    [75.1, CONTEXT_USAGE_LEVEL.CRITICAL],
    [99.9, CONTEXT_USAGE_LEVEL.CRITICAL],
    [100, CONTEXT_USAGE_LEVEL.FULL],
    [130, CONTEXT_USAGE_LEVEL.FULL]
  ])("rates %s percent as %s", (percent, level) => {
    expect(getPercentUsageLevel(percent)).toBe(level);
  });
});
