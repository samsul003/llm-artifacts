import type { AssistantMessage } from "@earendil-works/pi-ai";
import type { SessionEntry } from "@earendil-works/pi-coding-agent";
import type { SessionTokenUsage } from "@llm-artifacts/statusline-core";
import { MESSAGE_ROLE, SESSION_ENTRY_TYPE } from "../constants.ts";

/**
 * Lists the token usage of every assistant message in the session entries, one item per message.
 * @returns The input, output, cache read and cache write tokens of each message, in order.
 */
export function getSessionUsages(entries: SessionEntry[]): SessionTokenUsage[] {
  return entries.flatMap(entry => {
    if (entry.type !== SESSION_ENTRY_TYPE.MESSAGE) return [];

    const { message } = entry;

    if (message.role !== MESSAGE_ROLE.ASSISTANT) return [];

    const { input, output, cacheRead, cacheWrite } = (message as AssistantMessage).usage;

    return [{ input, output, cacheRead, cacheWrite }];
  });
}
