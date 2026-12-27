import { describe, expect, it } from "vitest";
import { formatCacheUsage } from "./formatCacheUsage.ts";

describe("formatCacheUsage", () => {
  it("formats the cache read tokens and the cache hit", () => {
    expect(
      formatCacheUsage({ input: 57_100, output: 45_000, cacheRead: 2_100_000, cacheWrite: 0 }),
    ).toBe("♻2.1M ✔97.4%");
  });
});
