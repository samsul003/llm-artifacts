/** Counts from which a number is shown with the unit `k` or `M`. */
export const COUNT_UNIT = {
  THOUSAND: 1_000,
  MILLION: 1_000_000,
} as const;

/** Count from which a thousands value drops its decimal, so `99.9k` is followed by `100k`. */
export const COUNT_UNIT_WHOLE_FROM = 100_000;
