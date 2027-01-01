import { describe, expect, it } from "vitest";
import { transformCacheUsage } from "./transformCacheUsage.ts";

describe("transformCacheUsage", () => {
  it("shows the cache read tokens and the cache hit with one decimal", () => {
    expect(
      transformCacheUsage({ input: 10, output: 5, cacheRead: 2_100_000, cacheWrite: 0 }, 97.43)
    ).toBe("♻2.1M ✔97.4%");
  });

  it("shows a cache hit of 0", () => {
    expect(transformCacheUsage({ input: 10, output: 5, cacheRead: 0, cacheWrite: 0 }, 0)).toBe(
      "♻0 ✔0.0%"
    );
  });
});
