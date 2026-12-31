import type { AssistantMessage } from "@earendil-works/pi-ai";
import type { SessionEntry } from "@earendil-works/pi-coding-agent";
import { MESSAGE_ROLE, SESSION_ENTRY_TYPE } from "../constants.ts";

/**
 * Adds up the cost of every assistant message in the session entries.
 * @returns The cost Pi reports, or undefined when it is 0: Pi reports 0 when no price is known for the model, and gives no way to tell that from a real 0.
 */
export function getSessionCost(entries: SessionEntry[]): number | undefined {
  const total = entries.reduce((sum, entry) => {
    if (entry.type !== SESSION_ENTRY_TYPE.MESSAGE) return sum;

    const { message } = entry;

    if (message.role !== MESSAGE_ROLE.ASSISTANT) return sum;

    return sum + (message as AssistantMessage).usage.cost.total;
  }, 0);

  return total === 0 ? undefined : total;
}
