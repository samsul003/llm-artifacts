import { describe, expect, it } from "vitest";
import { CURRENCY, NUMBER_FORMAT_STYLE } from "../constants/index.ts";
import { formatCost } from "./formatCost.ts";

describe("formatCost", () => {
  it("formats the cost as an estimate with two decimals", () => {
    expect(formatCost({ amount: 0.424, currency: CURRENCY.USD, locale: "en-US" })).toBe("~$0.42");
    expect(formatCost({ amount: 12.5, currency: CURRENCY.USD, locale: "en-US" })).toBe("~$12.50");
  });

  it("places the symbol like the locale does, without a space", () => {
    expect(formatCost({ amount: 0.424, currency: CURRENCY.USD, locale: "de-DE" })).toBe("~0,42$");
    expect(formatCost({ amount: 0.424, currency: "EUR", locale: "de-DE" })).toBe("~0,42€");
    expect(formatCost({ amount: 0.424, currency: "GBP", locale: "en-GB" })).toBe("~£0.42");
  });

  it("returns an empty string when the cost is 0", () => {
    expect(formatCost({ amount: 0, currency: CURRENCY.USD, locale: "en-US" })).toBe("");
  });

  it("returns an empty string when the cost is missing", () => {
    expect(formatCost({ amount: undefined, currency: CURRENCY.USD, locale: "en-US" })).toBe("");
  });

  it("uses the system locale when none is given", () => {
    const expected = new Intl.NumberFormat(undefined, {
      style: NUMBER_FORMAT_STYLE.CURRENCY,
      currency: CURRENCY.USD
    })
      .format(0.424)
      .replace(/\s/gu, "");

    expect(formatCost({ amount: 0.424, currency: CURRENCY.USD })).toBe(`~${expected}`);
  });
});
