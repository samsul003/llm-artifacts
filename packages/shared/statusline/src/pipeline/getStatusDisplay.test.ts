import { describe, expect, it } from "vitest";
import { CONTEXT_USAGE_LEVEL } from "../context/index.ts";
import { deriveStats } from "./deriveStats.ts";
import { formatStats } from "./formatStats.ts";
import { getStatusDisplay } from "./getStatusDisplay.ts";
import type { Facts } from "./types.ts";

const FACTS: Facts = {
  directory: "/Users/me/projects/llm-artifacts/",
  branch: "main",
  model: "unsloth/Qwen3.5-35B-A3B-GGUF:Q4_K_M",
  usages: [
    { input: 40_000, output: 20_000, cacheRead: 1_000_000, cacheWrite: 0 },
    { input: 17_100, output: 25_000, cacheRead: 1_100_000, cacheWrite: 0 }
  ],
  cost: 0.424,
  context: { tokens: 43_000, contextWindow: 82_000 },
  rateLimits: [{ label: "5h", percentUsed: 80 }]
};

describe("getStatusDisplay", () => {
  it("turns facts into the display texts, through both stages", () => {
    expect(getStatusDisplay(FACTS)).toEqual(formatStats(deriveStats(FACTS)));
  });

  it("gives the folder, the sums and the levels of the facts", () => {
    const display = getStatusDisplay(FACTS);

    expect(display.folder).toBe("llm-artifacts");
    expect(display.model).toBe("Qwen3.5-35B-A3B");
    expect(display.tokens).toBe("↑57.1k ↓45.0k");
    expect(display.context.level).toBe(CONTEXT_USAGE_LEVEL.HIGH);
    expect(display.rateLimits).toEqual([
      { label: "5h", text: "80%", level: CONTEXT_USAGE_LEVEL.CRITICAL }
    ]);
  });

  it("does not need a branch, a cost, a context or a rate limit", () => {
    const display = getStatusDisplay({
      directory: "/work/app",
      branch: null,
      model: null,
      usages: [],
      cost: null,
      context: null,
      rateLimits: []
    });

    expect(display).toMatchObject({ folder: "app", branch: null, cost: null, rateLimits: [] });
  });
});
