import { describe, expect, it } from "vitest";
import { enrichCacheHitPercent } from "./enrichCacheHitPercent.ts";

describe("enrichCacheHitPercent", () => {
  it("returns cache read as a share of all input tokens", () => {
    expect(enrichCacheHitPercent({ input: 20, output: 10, cacheRead: 75, cacheWrite: 5 })).toBe(75);
  });

  it("returns 0 when there are no input tokens", () => {
    expect(enrichCacheHitPercent({ input: 0, output: 10, cacheRead: 0, cacheWrite: 0 })).toBe(0);
  });
});
