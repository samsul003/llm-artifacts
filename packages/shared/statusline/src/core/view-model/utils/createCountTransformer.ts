import type { CreateCountTransformerOptions } from "../types.ts";

/**
 * Builds a transformer that shortens a count with the unit and the decimals the options give.
 * @returns A function from a count to text, such as `1.2k`, `183k` or `1.5M`. A count below the smallest unit stays a plain number.
 */
export function createCountTransformer(
  options: CreateCountTransformerOptions
): (count: number) => string {
  const { units, dropZeroDecimal } = options;

  return count => {
    const unit = units.find(({ from }) => count >= from);

    if (!unit) return `${count}`;

    const digits = unit.decimals.findLast(({ from }) => count >= from)?.digits ?? 0;
    const scaled = (count / unit.from).toFixed(digits);

    return `${dropZeroDecimal ? Number(scaled) : scaled}${unit.suffix}`;
  };
}
