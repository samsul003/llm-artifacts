import { describe, expect, it } from "vitest";
import { getContextUsagePercent } from "./getContextUsagePercent.ts";

describe("getContextUsagePercent", () => {
  it("returns the share of the window in use", () => {
    expect(getContextUsagePercent({ tokens: 40_000, contextWindow: 80_000 })).toBe(50);
  });

  it("returns null while the token count is unknown", () => {
    expect(getContextUsagePercent({ tokens: null, contextWindow: 80_000 })).toBeNull();
    expect(getContextUsagePercent({ contextWindow: 80_000 })).toBeNull();
  });

  it("returns null without usage", () => {
    expect(getContextUsagePercent(undefined)).toBeNull();
  });
});
