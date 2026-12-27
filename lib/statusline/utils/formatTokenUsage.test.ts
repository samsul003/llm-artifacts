import { describe, expect, it } from "vitest";
import { formatTokenUsage } from "./formatTokenUsage.ts";

describe("formatTokenUsage", () => {
  it("formats the input and output tokens", () => {
    expect(formatTokenUsage({ input: 57_100, output: 45_000, cacheRead: 0, cacheWrite: 0 })).toBe(
      "↑57.1k ↓45.0k",
    );
  });
});
