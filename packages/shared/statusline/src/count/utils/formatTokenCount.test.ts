import { describe, expect, it } from "vitest";
import { formatTokenCount } from "./formatTokenCount.ts";

describe("formatTokenCount", () => {
  it("returns the plain number below 1000", () => {
    expect(formatTokenCount(328)).toBe("328");
  });

  it("uses one decimal in thousands below 100k", () => {
    expect(formatTokenCount(57_100)).toBe("57.1k");
  });

  it("drops the decimal from 100k", () => {
    expect(formatTokenCount(183_000)).toBe("183k");
  });

  it("uses M from a million and keeps the decimal", () => {
    expect(formatTokenCount(2_100_000)).toBe("2.1M");
    expect(formatTokenCount(1_000_000)).toBe("1.0M");
  });
});
