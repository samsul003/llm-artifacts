import { describe, expect, it } from "vitest";
import { formatContextCapacity } from "./formatContextCapacity.ts";

describe("formatContextCapacity", () => {
  it("rounds to whole thousands", () => {
    expect(formatContextCapacity(42_998)).toBe("43k");
  });

  it("returns the plain number below 1000", () => {
    expect(formatContextCapacity(512)).toBe("512");
  });

  it("uses M from a million and drops a zero decimal", () => {
    expect(formatContextCapacity(1_000_000)).toBe("1M");
    expect(formatContextCapacity(1_500_000)).toBe("1.5M");
  });
});
