import { describe, expect, it } from "vitest";
import { transformContextCapacity } from "./transformContextCapacity.ts";

describe("transformContextCapacity", () => {
  it("rounds to whole thousands", () => {
    expect(transformContextCapacity(42_998)).toBe("43k");
  });

  it("returns the plain number below 1000", () => {
    expect(transformContextCapacity(512)).toBe("512");
  });

  it("uses M from a million and drops a zero decimal", () => {
    expect(transformContextCapacity(1_000_000)).toBe("1M");
    expect(transformContextCapacity(1_500_000)).toBe("1.5M");
  });
});
