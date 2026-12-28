import type { SessionEntry } from "@earendil-works/pi-coding-agent";
import { describe, expect, it } from "vitest";
import { MESSAGE_ROLE, SESSION_ENTRY_TYPE } from "../constants/index.ts";
import { getSessionCost } from "./getSessionCost.ts";

const assistant = (total: number) =>
  ({
    type: SESSION_ENTRY_TYPE.MESSAGE,
    message: { role: MESSAGE_ROLE.ASSISTANT, usage: { cost: { total } } }
  }) as unknown as SessionEntry;

const user = {
  type: SESSION_ENTRY_TYPE.MESSAGE,
  message: { role: MESSAGE_ROLE.USER }
} as unknown as SessionEntry;

describe("getSessionCost", () => {
  it("adds up the cost of the assistant messages", () => {
    expect(getSessionCost([assistant(0.1), user, assistant(0.25)])).toBeCloseTo(0.35);
  });

  it("returns 0 for no entries", () => {
    expect(getSessionCost([])).toBe(0);
  });
});
