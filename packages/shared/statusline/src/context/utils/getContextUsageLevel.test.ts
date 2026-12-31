import { describe, expect, it } from "vitest";
import { CONTEXT_USAGE_KIND, CONTEXT_USAGE_LEVEL } from "../constants.ts";
import type { ContextUsage } from "../types.ts";
import { getContextUsageLevel } from "./getContextUsageLevel.ts";

/** A known usage of a capacity of 100 tokens, so the token count is the percentage. */
function usedPercent(percent: number): ContextUsage {
  return { kind: CONTEXT_USAGE_KIND.KNOWN, tokens: percent, capacity: 100 };
}

describe("getContextUsageLevel", () => {
  it("returns low up to and including 25%", () => {
    expect(getContextUsageLevel(usedPercent(0))).toBe(CONTEXT_USAGE_LEVEL.LOW);
    expect(getContextUsageLevel(usedPercent(25))).toBe(CONTEXT_USAGE_LEVEL.LOW);
  });

  it("returns low while the token count is unknown and without usage", () => {
    expect(getContextUsageLevel({ kind: CONTEXT_USAGE_KIND.UNKNOWN, capacity: 100 })).toBe(
      CONTEXT_USAGE_LEVEL.LOW
    );
    expect(getContextUsageLevel({ kind: CONTEXT_USAGE_KIND.UNAVAILABLE })).toBe(
      CONTEXT_USAGE_LEVEL.LOW
    );
  });

  it("returns medium above 25% up to and including 50%", () => {
    expect(getContextUsageLevel(usedPercent(25.1))).toBe(CONTEXT_USAGE_LEVEL.MEDIUM);
    expect(getContextUsageLevel(usedPercent(50))).toBe(CONTEXT_USAGE_LEVEL.MEDIUM);
  });

  it("returns high above 50% up to and including 75%", () => {
    expect(getContextUsageLevel(usedPercent(50.1))).toBe(CONTEXT_USAGE_LEVEL.HIGH);
    expect(getContextUsageLevel(usedPercent(75))).toBe(CONTEXT_USAGE_LEVEL.HIGH);
  });

  it("returns critical above 75% and below 100%", () => {
    expect(getContextUsageLevel(usedPercent(75.1))).toBe(CONTEXT_USAGE_LEVEL.CRITICAL);
    expect(getContextUsageLevel(usedPercent(99.9))).toBe(CONTEXT_USAGE_LEVEL.CRITICAL);
  });

  it("returns full from 100%", () => {
    expect(getContextUsageLevel(usedPercent(100))).toBe(CONTEXT_USAGE_LEVEL.FULL);
    expect(getContextUsageLevel(usedPercent(130))).toBe(CONTEXT_USAGE_LEVEL.FULL);
  });
});
