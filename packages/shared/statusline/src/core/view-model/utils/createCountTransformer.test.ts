import { describe, expect, it } from "vitest";
import type { CreateCountTransformerOptions } from "../types.ts";
import { createCountTransformer } from "./createCountTransformer.ts";

const rules: CreateCountTransformerOptions = {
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

describe("createCountTransformer", () => {
  it("returns the plain number below the smallest unit", () => {
    expect(createCountTransformer(rules)(999)).toBe("999");
  });

  it("picks the largest unit that fits", () => {
    const transform = createCountTransformer(rules);

    expect(transform(1_500)).toBe("1.5k");
    expect(transform(2_500_000)).toBe("2.5M");
  });

  it("uses a unit from its exact start", () => {
    const transform = createCountTransformer(rules);

    expect(transform(1_000)).toBe("1.0k");
    expect(transform(1_000_000)).toBe("1.0M");
  });

  it("uses the digits of the last decimal step that is reached", () => {
    const transform = createCountTransformer(rules);

    expect(transform(57_100)).toBe("57.1k");
    expect(transform(183_000)).toBe("183k");
  });

  it("drops a zero decimal when the rules say so", () => {
    const transform = createCountTransformer({ ...rules, dropZeroDecimal: true });

    expect(transform(1_000)).toBe("1k");
    expect(transform(1_500)).toBe("1.5k");
    expect(transform(1_000_000)).toBe("1M");
  });
});
