import { describe, expect, it } from "vitest";
import { LEVEL } from "../constants.ts";
import { enrichRateLimit } from "./enrichRateLimit.ts";

describe("enrichRateLimit", () => {
  it("keeps the rate limit and adds the level of its percent", () => {
    expect(enrichRateLimit({ label: "5h", percentUsed: 80 })).toEqual({
      limit: { label: "5h", percentUsed: 80 },
      level: LEVEL.CRITICAL
    });
  });

  it.each([
    [0, LEVEL.LOW],
    [25, LEVEL.LOW],
    [60, LEVEL.HIGH],
    [100, LEVEL.FULL]
  ])("rates %s percent as %s", (percentUsed, level) => {
    expect(enrichRateLimit({ label: "7d", percentUsed }).level).toBe(level);
  });
});
