import type { AssistantMessage } from "@earendil-works/pi-ai";
import type { SessionEntry } from "@earendil-works/pi-coding-agent";
import {
  calculateSessionTokenUsage,
  DEFAULT_SESSION_TOKEN_USAGE,
  type SessionTokenUsage
} from "../../../../../../lib/statusline/index.ts";
import { MESSAGE_ROLE, SESSION_ENTRY_TYPE } from "../constants/index.ts";

/**
 * Adds up the token usage of every assistant message in the session entries.
 * @returns The input, output, cache read and cache write tokens.
 */
export function getSessionTokenUsage(entries: SessionEntry[]): SessionTokenUsage {
  return entries.reduce<SessionTokenUsage>((total, entry) => {
    if (entry.type !== SESSION_ENTRY_TYPE.MESSAGE) return total;

    const { message } = entry;

    if (message.role !== MESSAGE_ROLE.ASSISTANT) return total;

    return calculateSessionTokenUsage({ total, usage: (message as AssistantMessage).usage });
  }, DEFAULT_SESSION_TOKEN_USAGE);
}
