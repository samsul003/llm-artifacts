import type { ContextUsage, SessionEntry } from "@earendil-works/pi-coding-agent";
import { describe, expect, it } from "vitest";
import { MESSAGE_ROLE, SESSION_ENTRY_TYPE } from "./constants.ts";
import { transformSessionToFacts } from "./transformSessionToFacts.ts";

function assistant(input: number, output: number, cost: number): SessionEntry {
  return {
    type: SESSION_ENTRY_TYPE.MESSAGE,
    message: {
      role: MESSAGE_ROLE.ASSISTANT,
      usage: { input, output, cacheRead: 0, cacheWrite: 0, cost: { total: cost } }
    }
  } as unknown as SessionEntry;
}

describe("transformSessionToFacts", () => {
  it("maps the Pi session to the facts of the pipeline", () => {
    const context = { tokens: 43_000, contextWindow: 82_000, percent: 52.4 } as ContextUsage;

    expect(
      transformSessionToFacts({
        cwd: "/Users/me/llm-artifacts",
        branch: "main",
        modelId: "unsloth/Qwen3.5-35B-A3B-GGUF:Q4_K_M",
        entries: [assistant(10, 5, 0.25), assistant(20, 7, 0.5)],
        context
      })
    ).toEqual({
      directory: "/Users/me/llm-artifacts",
      branch: "main",
      model: "unsloth/Qwen3.5-35B-A3B-GGUF:Q4_K_M",
      usages: [
        { input: 10, output: 5, cacheRead: 0, cacheWrite: 0 },
        { input: 20, output: 7, cacheRead: 0, cacheWrite: 0 }
      ],
      cost: 0.75,
      context: { tokens: 43_000, contextWindow: 82_000 },
      rateLimits: []
    });
  });

  it("keeps a missing token count of the context", () => {
    const context = { tokens: null, contextWindow: 82_000, percent: null } as ContextUsage;
    const facts = transformSessionToFacts({
      cwd: "/a",
      branch: null,
      modelId: undefined,
      entries: [],
      context
    });

    expect(facts.context).toEqual({ tokens: null, contextWindow: 82_000 });
  });

  it("has no context, model or branch when Pi reports none", () => {
    expect(
      transformSessionToFacts({
        cwd: "/a",
        branch: null,
        modelId: undefined,
        entries: [],
        context: undefined
      })
    ).toEqual({
      directory: "/a",
      branch: null,
      model: null,
      usages: [],
      cost: 0,
      context: null,
      rateLimits: []
    });
  });
});
