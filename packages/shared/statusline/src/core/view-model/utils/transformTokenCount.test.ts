import { describe, expect, it } from "vitest";
import { transformTokenCount } from "./transformTokenCount.ts";

describe("transformTokenCount", () => {
  it("returns the plain number below 1000", () => {
    expect(transformTokenCount(328)).toBe("328");
  });

  it("uses one decimal in thousands below 100k", () => {
    expect(transformTokenCount(57_100)).toBe("57.1k");
  });

  it("drops the decimal from 100k", () => {
    expect(transformTokenCount(183_000)).toBe("183k");
  });

  it("uses M from a million and keeps the decimal", () => {
    expect(transformTokenCount(2_100_000)).toBe("2.1M");
    expect(transformTokenCount(1_000_000)).toBe("1.0M");
  });
});
