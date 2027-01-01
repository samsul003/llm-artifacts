import type { ContextUsage, SessionEntry } from "@earendil-works/pi-coding-agent";
import { describe, expect, it } from "vitest";
import { MESSAGE_ROLE, SESSION_ENTRY_TYPE } from "./constants.ts";
import { buildHostRecord } from "./buildHostRecord.ts";

function assistant(input: number, output: number, cost: number): SessionEntry {
  return {
    type: SESSION_ENTRY_TYPE.MESSAGE,
    message: {
      role: MESSAGE_ROLE.ASSISTANT,
      usage: { input, output, cacheRead: 0, cacheWrite: 0, cost: { total: cost } }
    }
  } as unknown as SessionEntry;
}

describe("buildHostRecord", () => {
  it("maps the Pi session to the host record of the profile pi", () => {
    const context = { tokens: 43_000, contextWindow: 82_000, percent: 52.4 } as ContextUsage;

    expect(
      buildHostRecord({
        cwd: "/Users/me/llm-artifacts",
        branch: "main",
        modelId: "unsloth/Qwen3.5-35B-A3B-GGUF:Q4_K_M",
        entries: [assistant(10, 5, 0.25), assistant(20, 7, 0.5)],
        context,
        autoCompaction: true
      })
    ).toStrictEqual({
      directory: "/Users/me/llm-artifacts",
      branch: "main",
      model: "unsloth/Qwen3.5-35B-A3B-GGUF:Q4_K_M",
      usages: [
        { input: 10, output: 5, cacheRead: 0, cacheWrite: 0 },
        { input: 20, output: 7, cacheRead: 0, cacheWrite: 0 }
      ],
      cost: 0.75,
      context: { tokens: 43_000, contextWindow: 82_000 },
      autoCompaction: true
    });
  });

  it("leaves out the tokens of the context when Pi has no count yet", () => {
    const context = { tokens: null, contextWindow: 82_000, percent: null } as ContextUsage;
    const record = buildHostRecord({
      cwd: "/a",
      branch: null,
      modelId: undefined,
      entries: [],
      context,
      autoCompaction: false
    });

    expect(record.context).toStrictEqual({ contextWindow: 82_000 });
  });

  it("leaves out the branch, model, cost and context when Pi gives none", () => {
    expect(
      buildHostRecord({
        cwd: "/a",
        branch: null,
        modelId: undefined,
        entries: [assistant(1, 1, 0)],
        context: undefined,
        autoCompaction: false
      })
    ).toStrictEqual({
      directory: "/a",
      usages: [{ input: 1, output: 1, cacheRead: 0, cacheWrite: 0 }],
      autoCompaction: false
    });
  });
});
