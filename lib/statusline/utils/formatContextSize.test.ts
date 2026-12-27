import { describe, expect, it } from "vitest";
import { formatContextSize } from "./formatContextSize.ts";

describe("formatContextSize", () => {
  it("rounds to whole thousands", () => {
    expect(formatContextSize(42_998)).toBe("43k");
  });

  it("returns the plain number below 1000", () => {
    expect(formatContextSize(512)).toBe("512");
  });

  it("uses M from a million and drops a zero decimal", () => {
    expect(formatContextSize(1_000_000)).toBe("1M");
    expect(formatContextSize(1_500_000)).toBe("1.5M");
  });
});
