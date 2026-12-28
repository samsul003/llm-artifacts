export type FormatCostOptions = {
  /** The cost, or undefined when the engine gives none. */
  amount: number | undefined;
  /** ISO 4217 code of the currency of `amount`. */
  currency: string;
  /** BCP 47 locale that sets the symbol and its position. The system locale when left out. */
  locale?: string;
};
