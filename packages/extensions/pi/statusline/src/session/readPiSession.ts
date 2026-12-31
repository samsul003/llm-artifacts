import type { HostRecord } from "@llm-artifacts/statusline";
import type { PI_PROFILE } from "./constants.ts";
import type { ReadPiSessionOptions } from "./types.ts";
import { getSessionCost, getSessionUsages } from "./utils/index.ts";

/**
 * Reads what Pi reports about a session into the host record of the profile pi.
 * @returns The record, with what Pi does not give left out.
 */
export function readPiSession(options: ReadPiSessionOptions): HostRecord<typeof PI_PROFILE> {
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
