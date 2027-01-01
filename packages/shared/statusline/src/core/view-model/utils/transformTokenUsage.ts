import type { TokenUsage } from "../../types.ts";
import { STATS_ICON } from "../constants.ts";
import { transformTokenCount } from "./transformTokenCount.ts";

/**
 * Turns the input and output tokens of a session into text.
 * @returns For example `↑57.1k ↓45.0k`.
 */
export function transformTokenUsage({ input, output }: TokenUsage): string {
  return `${STATS_ICON.INPUT}${transformTokenCount(input)} ${STATS_ICON.OUTPUT}${transformTokenCount(output)}`;
}
