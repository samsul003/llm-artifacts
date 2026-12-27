import type { SessionEntry } from "@earendil-works/pi-coding-agent";
import { describe, expect, it } from "vitest";
import { MESSAGE_ROLE, SESSION_ENTRY_TYPE } from "../constants/index.ts";
import { getSessionTokenUsage } from "./getSessionTokenUsage.ts";

const assistant = (input: number, output: number, cacheRead: number, cacheWrite: number) =>
  ({
    type: SESSION_ENTRY_TYPE.MESSAGE,
    message: { role: MESSAGE_ROLE.ASSISTANT, usage: { input, output, cacheRead, cacheWrite } },
  }) as unknown as SessionEntry;

const user = {
  type: SESSION_ENTRY_TYPE.MESSAGE,
  message: { role: MESSAGE_ROLE.USER },
} as unknown as SessionEntry;

describe("getSessionTokenUsage", () => {
  it("adds up the token usage of the assistant messages", () => {
    expect(
      getSessionTokenUsage([assistant(10, 5, 100, 1), user, assistant(20, 7, 200, 2)]),
    ).toEqual({
      input: 30,
      output: 12,
      cacheRead: 300,
      cacheWrite: 3,
    });
  });

  it("returns zeros for no entries", () => {
    expect(getSessionTokenUsage([])).toEqual({ input: 0, output: 0, cacheRead: 0, cacheWrite: 0 });
  });
});
