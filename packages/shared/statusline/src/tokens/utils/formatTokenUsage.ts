import { formatTokenCount } from "../../count/index.ts";
import { STATS_ICON } from "../constants.ts";
import type { SessionTokenUsage } from "../types.ts";

/**
 * Formats the input and output tokens of a session.
 * @returns For example `↑57.1k ↓45.0k`.
 */
export function formatTokenUsage({ input, output }: SessionTokenUsage): string {
  return `${STATS_ICON.INPUT}${formatTokenCount(input)} ${STATS_ICON.OUTPUT}${formatTokenCount(output)}`;
}
