import { describe, expect, it } from "vitest";
import { buildViewModel } from "./buildViewModel.ts";
import { CONTEXT_SNAPSHOT_KIND } from "./constants.ts";
import { enrichSnapshot } from "./data-model/index.ts";
import type { StatuslineSnapshot } from "./types.ts";
import { transformViewModel } from "./view-model/transformViewModel.ts";

const snapshot: StatuslineSnapshot = {
  directory: "/Users/me/projects/llm-artifacts",
  branch: null,
  model: "claude-sonnet-5-5",
  cost: null,
  autoCompaction: null,
  usages: [{ input: 46, output: 12, cacheRead: 7_200_000, cacheWrite: 0 }],
  context: { kind: CONTEXT_SNAPSHOT_KIND.UNKNOWN, contextWindow: 1_000_000 },
  rateLimits: [
    { label: "5h", percentUsed: 14 },
    { label: "7d", percentUsed: 24 }
  ]
};

describe("buildViewModel", () => {
  it("runs the two stages: the snapshot is enriched and then transformed", () => {
    expect(buildViewModel(snapshot)).toEqual(transformViewModel(enrichSnapshot(snapshot)));
  });

  it("gives the texts of the statusline from a snapshot", () => {
    expect(buildViewModel(snapshot)).toMatchObject({
      folder: "llm-artifacts",
      branch: null,
      model: "claude-sonnet-5-5",
      tokens: "↑46 ↓12",
      cost: null,
      compaction: null,
      context: { kind: CONTEXT_SNAPSHOT_KIND.UNKNOWN, text: "∅/1M" }
    });
  });
});
