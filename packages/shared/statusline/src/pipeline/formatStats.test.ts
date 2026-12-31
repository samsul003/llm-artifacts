import { describe, expect, it } from "vitest";
import { CONTEXT_USAGE_KIND, CONTEXT_USAGE_LEVEL } from "../context/index.ts";
import { formatStats } from "./formatStats.ts";
import type { Stats } from "./types.ts";

function createStats(overrides: Partial<Stats> = {}): Stats {
  return {
    folder: "llm-artifacts",
    branch: "main",
    model: "claude-fable-5-1",
    totals: { input: 57_100, output: 45_000, cacheRead: 2_100_000, cacheWrite: 0 },
    cacheHitPercent: 97.4,
    cost: 0.424,
    context: { kind: CONTEXT_USAGE_KIND.KNOWN, tokens: 43_000, capacity: 82_000 },
    contextLevel: CONTEXT_USAGE_LEVEL.HIGH,
    rateLimits: [],
    ...overrides
  };
}

describe("formatStats", () => {
  it("keeps the folder, the branch and the model as they are", () => {
    const display = formatStats(createStats());

    expect(display.folder).toBe("llm-artifacts");
    expect(display.branch).toBe("main");
    expect(display.model).toBe("claude-fable-5-1");
    expect(formatStats(createStats({ branch: null })).branch).toBeNull();
    expect(formatStats(createStats({ model: null })).model).toBeNull();
  });

  it("formats the input and output tokens", () => {
    expect(formatStats(createStats()).tokens).toBe("↑57.1k ↓45.0k");
  });

  it("formats the cache read and the cache hit", () => {
    const display = formatStats(
      createStats({ totals: { input: 100, output: 0, cacheRead: 300, cacheWrite: 0 } })
    );

    expect(display.cache).toBe("♻300 ✔75.0%");
  });

  describe("cost", () => {
    it("is an estimate with the currency symbol", () => {
      expect(formatStats(createStats({ cost: 0.424 })).cost).toMatch(/^~.*0[.,]42/u);
    });

    it("is null when the host gives none, or the cost is 0", () => {
      expect(formatStats(createStats({ cost: null })).cost).toBeNull();
      expect(formatStats(createStats({ cost: 0 })).cost).toBeNull();
    });
  });

  describe("context", () => {
    it("has the text of the usage and the level of the stats", () => {
      expect(formatStats(createStats()).context).toEqual({
        text: "43k/82k ◑52.4%",
        level: CONTEXT_USAGE_LEVEL.HIGH
      });
    });

    it("shows the unknown icon while the token count is missing", () => {
      const display = formatStats(
        createStats({
          context: { kind: CONTEXT_USAGE_KIND.UNKNOWN, capacity: 82_000 },
          contextLevel: CONTEXT_USAGE_LEVEL.LOW
        })
      );

      expect(display.context).toEqual({ text: "∅/82k", level: CONTEXT_USAGE_LEVEL.LOW });
    });
  });

  describe("rate limits", () => {
    it("is empty without limits", () => {
      expect(formatStats(createStats({ rateLimits: [] })).rateLimits).toEqual([]);
    });

    it("rounds each percentage and keeps the label, the level and the order", () => {
      const display = formatStats(
        createStats({
          rateLimits: [
            { label: "5h", percentUsed: 79.6, level: CONTEXT_USAGE_LEVEL.CRITICAL },
            { label: "7d", percentUsed: 10.2, level: CONTEXT_USAGE_LEVEL.LOW }
          ]
        })
      );

      expect(display.rateLimits).toEqual([
        { label: "5h", text: "80%", level: CONTEXT_USAGE_LEVEL.CRITICAL },
        { label: "7d", text: "10%", level: CONTEXT_USAGE_LEVEL.LOW }
      ]);
    });
  });
});
