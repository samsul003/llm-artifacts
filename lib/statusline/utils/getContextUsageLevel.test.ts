import { describe, expect, it } from "vitest";
import { CONTEXT_USAGE_LEVEL } from "../constants/index.ts";
import { getContextUsageLevel } from "./getContextUsageLevel.ts";

describe("getContextUsageLevel", () => {
  it("returns low below 60% and when the percentage is unknown", () => {
    expect(getContextUsageLevel(59.9)).toBe(CONTEXT_USAGE_LEVEL.LOW);
    expect(getContextUsageLevel(null)).toBe(CONTEXT_USAGE_LEVEL.LOW);
  });

  it("returns high from 60% to below 85%", () => {
    expect(getContextUsageLevel(60)).toBe(CONTEXT_USAGE_LEVEL.HIGH);
    expect(getContextUsageLevel(84.9)).toBe(CONTEXT_USAGE_LEVEL.HIGH);
  });

  it("returns full from 85%", () => {
    expect(getContextUsageLevel(85)).toBe(CONTEXT_USAGE_LEVEL.FULL);
  });
});
