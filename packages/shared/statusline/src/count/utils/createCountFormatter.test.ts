import { describe, expect, it } from "vitest";
import type { CountRules } from "../types.ts";
import { createCountFormatter } from "./createCountFormatter.ts";

const rules: CountRules = {
  units: [
    { from: 1_000_000, suffix: "M", decimals: [{ from: 1_000_000, digits: 1 }] },
    {
      from: 1_000,
      suffix: "k",
      decimals: [
        { from: 1_000, digits: 1 },
        { from: 100_000, digits: 0 }
      ]
    }
  ],
  dropZeroDecimal: false
};

describe("createCountFormatter", () => {
  it("returns the plain number below the smallest unit", () => {
    expect(createCountFormatter(rules)(999)).toBe("999");
  });

  it("picks the largest unit that fits", () => {
    const format = createCountFormatter(rules);

    expect(format(1_500)).toBe("1.5k");
    expect(format(2_500_000)).toBe("2.5M");
  });

  it("uses a unit from its exact start", () => {
    const format = createCountFormatter(rules);

    expect(format(1_000)).toBe("1.0k");
    expect(format(1_000_000)).toBe("1.0M");
  });

  it("uses the digits of the last decimal step that is reached", () => {
    const format = createCountFormatter(rules);

    expect(format(57_100)).toBe("57.1k");
    expect(format(183_000)).toBe("183k");
  });

  it("drops a zero decimal when the rules say so", () => {
    const format = createCountFormatter({ ...rules, dropZeroDecimal: true });

    expect(format(1_000)).toBe("1k");
    expect(format(1_500)).toBe("1.5k");
    expect(format(1_000_000)).toBe("1M");
  });
});
