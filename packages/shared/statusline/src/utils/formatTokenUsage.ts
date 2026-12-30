import { STATS_ICON } from "../constants/index.ts";
import type { SessionTokenUsage } from "../types/index.ts";
import { formatTokens } from "./formatTokens.ts";

/**
 * Formats the input and output tokens of a session.
 * @returns For example `↑57.1k ↓45.0k`.
 */
export function formatTokenUsage({ input, output }: SessionTokenUsage): string {
  return `${STATS_ICON.INPUT}${formatTokens(input)} ${STATS_ICON.OUTPUT}${formatTokens(output)}`;
}
