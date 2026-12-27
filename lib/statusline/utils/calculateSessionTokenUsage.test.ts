import { describe, expect, it } from "vitest";
import { calculateSessionTokenUsage } from "./calculateSessionTokenUsage.ts";

describe("calculateSessionTokenUsage", () => {
  it("adds the request usage to the totals without changing them", () => {
    const total = { input: 10, output: 5, cacheRead: 100, cacheWrite: 1 };
    const usage = { input: 2, output: 3, cacheRead: 50, cacheWrite: 4 };

    expect(calculateSessionTokenUsage({ total, usage })).toEqual({
      input: 12,
      output: 8,
      cacheRead: 150,
      cacheWrite: 5,
    });
    expect(total).toEqual({ input: 10, output: 5, cacheRead: 100, cacheWrite: 1 });
  });
});
