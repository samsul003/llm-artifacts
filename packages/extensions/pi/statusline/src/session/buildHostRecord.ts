import type { ProfileRecord } from "@llm-artifacts/statusline";
import type { PI_PROFILE } from "./constants.ts";
import type { BuildHostRecordOptions } from "./types.ts";
import { getSessionCost, getSessionUsages } from "./utils/index.ts";

/**
 * Builds the host record of the profile pi from what Pi reports about a session.
 * @returns The record, with what Pi does not give left out.
 */
export function buildHostRecord(options: BuildHostRecordOptions): ProfileRecord<typeof PI_PROFILE> {
  const { cwd, branch, modelId, entries, context, autoCompaction } = options;
  const cost = getSessionCost(entries);

  return {
    directory: cwd,
    usages: getSessionUsages(entries),
    autoCompaction,
    ...(branch !== null && { branch }),
    ...(modelId !== undefined && { model: modelId }),
    ...(cost !== undefined && { cost }),
    ...(context && {
      context: {
        contextWindow: context.contextWindow,
        ...(context.tokens !== null && { tokens: context.tokens })
      }
    })
  };
}
