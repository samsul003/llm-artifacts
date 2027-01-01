import { describe, expect, it } from "vitest";
import { transformTokenUsage } from "./transformTokenUsage.ts";

describe("transformTokenUsage", () => {
  it("shows the input and output tokens with their icons", () => {
    expect(
      transformTokenUsage({ input: 57_100, output: 45_000, cacheRead: 5, cacheWrite: 5 })
    ).toBe("↑57.1k ↓45.0k");
  });

  it("shows plain numbers below a thousand", () => {
    expect(transformTokenUsage({ input: 46, output: 12, cacheRead: 0, cacheWrite: 0 })).toBe(
      "↑46 ↓12"
    );
  });
});
