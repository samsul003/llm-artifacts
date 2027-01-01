import type { ProfileRecord } from "@llm-artifacts/statusline";
import { RATE_LIMIT_LABEL, type CLAUDE_CODE_PROFILE } from "./constants.ts";
import type { BuildHostRecordOptions } from "./types.ts";

/**
 * Builds the host record of the profile claude-code from what the plugin API reports about a session.
 * @returns The record, with the cost left out when the engine gives none and the rate limits of unknown kinds left out.
 */
export function buildHostRecord(
  options: BuildHostRecordOptions
): ProfileRecord<typeof CLAUDE_CODE_PROFILE> {
  const { cwd, model, usages, snapshot } = options;
  const { context, rateLimits, cost } = snapshot;

  return {
    directory: cwd,
    model,
    usages,
    context: {
      contextWindow: context.window,
      ...(context.tokens !== undefined && { tokens: context.tokens })
    },
    rateLimits: rateLimits.flatMap(({ kind, percentUsed }) =>
      kind in RATE_LIMIT_LABEL ? [{ label: RATE_LIMIT_LABEL[kind] as string, percentUsed }] : []
    ),
    ...(cost !== undefined && { cost: cost.usd })
  };
}
