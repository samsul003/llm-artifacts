import { describe, expect, it } from "vitest";
import { formatTokens } from "./formatTokens.ts";

describe("formatTokens", () => {
  it("returns the plain number below 1000", () => {
    expect(formatTokens(328)).toBe("328");
  });

  it("uses one decimal in thousands below 100k", () => {
    expect(formatTokens(57_100)).toBe("57.1k");
  });

  it("drops the decimal from 100k", () => {
    expect(formatTokens(183_000)).toBe("183k");
  });

  it("uses M from a million", () => {
    expect(formatTokens(2_100_000)).toBe("2.1M");
  });
});
