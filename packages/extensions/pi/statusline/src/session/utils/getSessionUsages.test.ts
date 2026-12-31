import type { SessionEntry } from "@earendil-works/pi-coding-agent";
import { describe, expect, it } from "vitest";
import { MESSAGE_ROLE, SESSION_ENTRY_TYPE } from "../constants.ts";
import { getSessionUsages } from "./getSessionUsages.ts";

function assistant(
  input: number,
  output: number,
  cacheRead: number,
  cacheWrite: number
): SessionEntry {
  return {
    type: SESSION_ENTRY_TYPE.MESSAGE,
    message: { role: MESSAGE_ROLE.ASSISTANT, usage: { input, output, cacheRead, cacheWrite } }
  } as unknown as SessionEntry;
}

const user = {
  type: SESSION_ENTRY_TYPE.MESSAGE,
  message: { role: MESSAGE_ROLE.USER }
} as unknown as SessionEntry;

const other = { type: "compaction" } as unknown as SessionEntry;

describe("getSessionUsages", () => {
  it("lists the token usage of each assistant message, in order, without adding it up", () => {
    const entries = [assistant(10, 5, 100, 1), user, other, assistant(20, 7, 200, 2)];

    expect(getSessionUsages(entries)).toEqual([
      { input: 10, output: 5, cacheRead: 100, cacheWrite: 1 },
      { input: 20, output: 7, cacheRead: 200, cacheWrite: 2 }
    ]);
  });

  it("returns an empty list for no entries", () => {
    expect(getSessionUsages([])).toEqual([]);
  });

  it("copies only the four token kinds", () => {
    const entry = {
      type: SESSION_ENTRY_TYPE.MESSAGE,
      message: {
        role: MESSAGE_ROLE.ASSISTANT,
        usage: { input: 1, output: 2, cacheRead: 3, cacheWrite: 4, totalTokens: 10 }
      }
    } as unknown as SessionEntry;

    expect(getSessionUsages([entry])).toEqual([
      { input: 1, output: 2, cacheRead: 3, cacheWrite: 4 }
    ]);
  });
});
