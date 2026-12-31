/** From which count a unit shows `digits` decimals. */
export type DecimalStep = {
  from: number;
  digits: number;
};

/** A unit such as `k`, shown from `from`. The last step that a count reaches sets the decimals. */
export type CountUnit = {
  from: number;
  suffix: string;
  decimals: DecimalStep[];
};

/** How a count is shortened. */
export type CountRules = {
  /** Largest unit first. */
  units: CountUnit[];
  /** Drop a decimal that is zero, so `1.0M` becomes `1M`. */
  dropZeroDecimal: boolean;
};
