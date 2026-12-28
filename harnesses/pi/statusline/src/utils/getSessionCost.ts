import type { AssistantMessage } from "@earendil-works/pi-ai";
import type { SessionEntry } from "@earendil-works/pi-coding-agent";
import { MESSAGE_ROLE, SESSION_ENTRY_TYPE } from "../constants/index.ts";

/**
 * Adds up the cost of every assistant message in the session entries.
 * @returns The cost Pi reports, which is 0 when no price is known for the model.
 */
export function getSessionCost(entries: SessionEntry[]): number {
  return entries.reduce((total, entry) => {
    if (entry.type !== SESSION_ENTRY_TYPE.MESSAGE) return total;

    const { message } = entry;

    if (message.role !== MESSAGE_ROLE.ASSISTANT) return total;

    return total + (message as AssistantMessage).usage.cost.total;
  }, 0);
}
