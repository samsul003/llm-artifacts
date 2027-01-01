import { describe, expect, it } from "vitest";
import { CONTEXT_SNAPSHOT_KIND } from "../constants.ts";
import type { StatuslineSnapshot } from "../types.ts";
import { LEVEL } from "./constants.ts";
import { enrichSnapshot } from "./enrichSnapshot.ts";

const snapshot: StatuslineSnapshot = {
  directory: "/Users/me/projects/llm-artifacts",
  branch: "main",
  model: "unsloth/Qwen3.5-35B-A3B-GGUF:Q4_K_M",
  cost: 0.42,
  autoCompaction: true,
  usages: [
    { input: 10, output: 5, cacheRead: 100, cacheWrite: 0 },
    { input: 10, output: 5, cacheRead: 0, cacheWrite: 0 }
  ],
  context: { kind: CONTEXT_SNAPSHOT_KIND.KNOWN, contextWindow: 100, tokens: 80 },
  rateLimits: [
    { label: "5h", percentUsed: 14 },
    { label: "7d", percentUsed: 100 }
  ]
};

describe("enrichSnapshot", () => {
  it("keeps the snapshot as it is, so no value is stored twice", () => {
    expect(enrichSnapshot(snapshot).snapshot).toBe(snapshot);
  });

  it("derives the folder, the model name, the totals and the cache hit", () => {
    expect(enrichSnapshot(snapshot)).toMatchObject({
      folder: "llm-artifacts",
      modelName: "Qwen3.5-35B-A3B",
      totals: { input: 20, output: 10, cacheRead: 100, cacheWrite: 0 },
      cacheHitPercent: (100 / 120) * 100
    });
  });

  it("derives the context with its level", () => {
    expect(enrichSnapshot(snapshot).context).toEqual({
      kind: CONTEXT_SNAPSHOT_KIND.KNOWN,
      percentUsed: 80,
      level: LEVEL.CRITICAL
    });
  });

  it("derives one level per rate limit, in order", () => {
    expect(enrichSnapshot(snapshot).rateLimitLevels).toEqual([
      { limit: { label: "5h", percentUsed: 14 }, level: LEVEL.LOW },
      { limit: { label: "7d", percentUsed: 100 }, level: LEVEL.FULL }
    ]);
  });

  it("copes with a host that reports little: no model, no usages, no context, no limits", () => {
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

    expect(enrichSnapshot(bare)).toEqual({
      snapshot: bare,
      folder: "",
      modelName: null,
      totals: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 },
      cacheHitPercent: 0,
      context: { kind: CONTEXT_SNAPSHOT_KIND.UNAVAILABLE },
      rateLimitLevels: []
    });
  });
});
