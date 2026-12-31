import { describe, expect, it } from "vitest";
import { CONTEXT_USAGE_KIND } from "../constants.ts";
import { getContextUsagePercent } from "./getContextUsagePercent.ts";

describe("getContextUsagePercent", () => {
  it("returns the share of the capacity in use", () => {
    expect(
      getContextUsagePercent({ kind: CONTEXT_USAGE_KIND.KNOWN, tokens: 40_000, capacity: 80_000 })
    ).toBe(50);
  });

  it("returns 0 when no token is in use", () => {
    expect(
      getContextUsagePercent({ kind: CONTEXT_USAGE_KIND.KNOWN, tokens: 0, capacity: 80_000 })
    ).toBe(0);
  });
});
