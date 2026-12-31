import type { SessionEntry } from "@earendil-works/pi-coding-agent";
import { describe, expect, it } from "vitest";
import { MESSAGE_ROLE, SESSION_ENTRY_TYPE } from "../constants.ts";
import { getSessionCost } from "./getSessionCost.ts";

function assistant(total: number): SessionEntry {
  return {
    type: SESSION_ENTRY_TYPE.MESSAGE,
    message: { role: MESSAGE_ROLE.ASSISTANT, usage: { cost: { total } } }
  } as unknown as SessionEntry;
}

const user = {
  type: SESSION_ENTRY_TYPE.MESSAGE,
  message: { role: MESSAGE_ROLE.USER }
} as unknown as SessionEntry;

describe("getSessionCost", () => {
  it("adds up the cost of the assistant messages", () => {
    expect(getSessionCost([assistant(0.1), user, assistant(0.25)])).toBeCloseTo(0.35);
  });

  it("returns no cost for no entries", () => {
    expect(getSessionCost([])).toBeUndefined();
  });

  it("returns no cost when Pi has no price and reports 0", () => {
    expect(getSessionCost([assistant(0), user, assistant(0)])).toBeUndefined();
  });
});
