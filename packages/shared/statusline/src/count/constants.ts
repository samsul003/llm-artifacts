import type { CountRules } from "./types.ts";

/** Counts from which a number is shown with the unit `k` or `M`. */
export const COUNT_UNIT = {
  THOUSAND: 1_000,
  MILLION: 1_000_000
} as const;

/** Token counts: one decimal below 100k, none from 100k, and `M` keeps its decimal, so `99.9k` is followed by `100k`. */
export const TOKEN_COUNT_RULES: CountRules = {
  units: [
    { from: COUNT_UNIT.MILLION, suffix: "M", decimals: [{ from: COUNT_UNIT.MILLION, digits: 1 }] },
    {
      from: COUNT_UNIT.THOUSAND,
      suffix: "k",
      decimals: [
        { from: COUNT_UNIT.THOUSAND, digits: 1 },
        { from: 100_000, digits: 0 }
      ]
    }
  ],
  dropZeroDecimal: false
};

/** Context capacities: whole thousands, and `M` with one decimal that is dropped when it is zero. */
export const CONTEXT_CAPACITY_RULES: CountRules = {
  units: [
    { from: COUNT_UNIT.MILLION, suffix: "M", decimals: [{ from: COUNT_UNIT.MILLION, digits: 1 }] },
    { from: COUNT_UNIT.THOUSAND, suffix: "k", decimals: [{ from: COUNT_UNIT.THOUSAND, digits: 0 }] }
  ],
  dropZeroDecimal: true
};
