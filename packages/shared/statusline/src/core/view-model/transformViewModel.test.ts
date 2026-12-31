import { describe, expect, it } from "vitest";
import { enrichSnapshot, LEVEL } from "../data-model/index.ts";
import { CONTEXT_SNAPSHOT_KIND } from "../constants.ts";
import type { StatuslineSnapshot } from "../types.ts";
import { transformViewModel } from "./transformViewModel.ts";

const snapshot: StatuslineSnapshot = {
  directory: "/Users/me/projects/llm-artifacts",
  branch: "main",
  model: "unsloth/Qwen3.5-35B-A3B-GGUF:Q4_K_M",
  cost: 0.424,
  autoCompaction: true,
  usages: [
    { input: 57_100, output: 45_000, cacheRead: 2_100_000, cacheWrite: 0 },
    { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 }
  ],
  context: { kind: CONTEXT_SNAPSHOT_KIND.KNOWN, contextWindow: 82_000, tokens: 43_000 },
  rateLimits: [{ label: "5h", percentUsed: 14.4 }]
};

describe("transformViewModel", () => {
  it("turns the data model into one text per stat", () => {
    const view = transformViewModel(enrichSnapshot(snapshot));

    expect(view).toMatchObject({
      folder: "llm-artifacts",
      branch: "main",
      model: "Qwen3.5-35B-A3B",
      tokens: "↑57.1k ↓45.0k",
      cache: "♻2.1M ✔97.4%",
      compaction: "▶",
      context: { kind: CONTEXT_SNAPSHOT_KIND.KNOWN, text: "43k/82k ◑52.4%", level: LEVEL.HIGH },
      rateLimits: [{ label: "5h", value: { text: "14%", level: LEVEL.LOW } }]
    });
    expect(view.cost).toMatch(/^~\S*0[.,]42\S*$/u);
  });

  it("keeps what a host does not give as null or empty", () => {
    const bare: StatuslineSnapshot = {
      directory: "/",
      branch: null,
      model: null,
      cost: null,
      autoCompaction: null,
      usages: [],
      context: { kind: CONTEXT_SNAPSHOT_KIND.UNAVAILABLE },
      rateLimits: []
    };

    expect(transformViewModel(enrichSnapshot(bare))).toEqual({
      folder: "",
      branch: null,
      model: null,
      tokens: "↑0 ↓0",
      cache: "♻0 ✔0.0%",
      cost: null,
      compaction: null,
      context: { kind: CONTEXT_SNAPSHOT_KIND.UNAVAILABLE, text: "∅/∅" },
      rateLimits: []
    });
  });
});
