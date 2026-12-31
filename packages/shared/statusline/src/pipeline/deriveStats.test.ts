import { describe, expect, it } from "vitest";
import { CONTEXT_USAGE_KIND, CONTEXT_USAGE_LEVEL } from "../context/index.ts";
import type { Facts } from "./types.ts";
import { deriveStats } from "./deriveStats.ts";

function createFacts(overrides: Partial<Facts> = {}): Facts {
  return {
    directory: "/Users/me/llm-artifacts",
    branch: "main",
    model: null,
    usages: [],
    cost: null,
    context: null,
    rateLimits: [],
    ...overrides
  };
}

describe("deriveStats", () => {
  describe("folder", () => {
    it.each([
      ["/Users/me/llm-artifacts", "llm-artifacts"],
      ["/Users/me/llm-artifacts/", "llm-artifacts"],
      ["C:\\Users\\me\\llm-artifacts", "llm-artifacts"],
      ["/", ""]
    ])("takes the last part of %s", (directory, folder) => {
      expect(deriveStats(createFacts({ directory })).folder).toBe(folder);
    });
  });

  describe("branch", () => {
    it("keeps the branch and keeps null outside a repository", () => {
      expect(deriveStats(createFacts({ branch: "main" })).branch).toBe("main");
      expect(deriveStats(createFacts({ branch: null })).branch).toBeNull();
    });
  });

  describe("model", () => {
    it("is the model name, with no provider and no format tags", () => {
      const model = "unsloth/Qwen3.5-35B-A3B-GGUF:Q4_K_M";

      expect(deriveStats(createFacts({ model })).model).toBe("Qwen3.5-35B-A3B");
    });

    it("is null when the host gives none", () => {
      expect(deriveStats(createFacts({ model: null })).model).toBeNull();
    });
  });

  describe("totals", () => {
    it("sums the usages of every request, kind by kind", () => {
      const usages = [
        { input: 10, output: 5, cacheRead: 100, cacheWrite: 1 },
        { input: 2, output: 3, cacheRead: 50, cacheWrite: 4 },
        { input: 7, output: 1, cacheRead: 9, cacheWrite: 2 }
      ];

      expect(deriveStats(createFacts({ usages })).totals).toEqual({
        input: 19,
        output: 9,
        cacheRead: 159,
        cacheWrite: 7
      });
    });

    it("is zero without any usage", () => {
      expect(deriveStats(createFacts({ usages: [] })).totals).toEqual({
        input: 0,
        output: 0,
        cacheRead: 0,
        cacheWrite: 0
      });
    });

    it("does not change the usages it was given", () => {
      const usages = [{ input: 1, output: 2, cacheRead: 3, cacheWrite: 4 }];

      deriveStats(createFacts({ usages }));

      expect(usages).toEqual([{ input: 1, output: 2, cacheRead: 3, cacheWrite: 4 }]);
    });
  });

  describe("cache hit", () => {
    it("is the share of all input tokens that were read from the cache", () => {
      const usages = [{ input: 100, output: 5, cacheRead: 300, cacheWrite: 0 }];

      expect(deriveStats(createFacts({ usages })).cacheHitPercent).toBe(75);
    });

    it("is 0 without input tokens", () => {
      expect(deriveStats(createFacts()).cacheHitPercent).toBe(0);
    });
  });

  describe("cost", () => {
    it("keeps the cost, and keeps null when the host gives none", () => {
      expect(deriveStats(createFacts({ cost: 0.424 })).cost).toBe(0.424);
      expect(deriveStats(createFacts({ cost: null })).cost).toBeNull();
    });
  });

  describe("context", () => {
    it("is known, with its level, when the token count is reported", () => {
      const stats = deriveStats(
        createFacts({ context: { tokens: 43_000, contextWindow: 81_920 } })
      );

      expect(stats.context).toEqual({
        kind: CONTEXT_USAGE_KIND.KNOWN,
        tokens: 43_000,
        capacity: 81_920
      });
      expect(stats.contextLevel).toBe(CONTEXT_USAGE_LEVEL.HIGH);
    });

    it("is unknown, and low, while the token count is missing", () => {
      const stats = deriveStats(createFacts({ context: { tokens: null, contextWindow: 81_920 } }));

      expect(stats.context).toEqual({ kind: CONTEXT_USAGE_KIND.UNKNOWN, capacity: 81_920 });
      expect(stats.contextLevel).toBe(CONTEXT_USAGE_LEVEL.LOW);
    });

    it("is unavailable, and low, when the host reports no context", () => {
      const stats = deriveStats(createFacts({ context: null }));

      expect(stats.context).toEqual({ kind: CONTEXT_USAGE_KIND.UNAVAILABLE });
      expect(stats.contextLevel).toBe(CONTEXT_USAGE_LEVEL.LOW);
    });
  });

  describe("rate limits", () => {
    it.each([
      [0, CONTEXT_USAGE_LEVEL.LOW],
      [25, CONTEXT_USAGE_LEVEL.LOW],
      [25.1, CONTEXT_USAGE_LEVEL.MEDIUM],
      [50, CONTEXT_USAGE_LEVEL.MEDIUM],
      [50.1, CONTEXT_USAGE_LEVEL.HIGH],
      [75, CONTEXT_USAGE_LEVEL.HIGH],
      [75.1, CONTEXT_USAGE_LEVEL.CRITICAL],
      [99.9, CONTEXT_USAGE_LEVEL.CRITICAL],
      [100, CONTEXT_USAGE_LEVEL.FULL]
    ])("rates %s percent as %s on the shared scale", (percentUsed, level) => {
      const rateLimits = [{ label: "5h", percentUsed }];

      expect(deriveStats(createFacts({ rateLimits })).rateLimits).toEqual([
        { label: "5h", percentUsed, level }
      ]);
    });

    it("keeps the order and the labels, and is empty without limits", () => {
      const rateLimits = [
        { label: "5h", percentUsed: 80 },
        { label: "7d", percentUsed: 10 }
      ];

      expect(deriveStats(createFacts({ rateLimits })).rateLimits.map(({ label }) => label)).toEqual(
        ["5h", "7d"]
      );
      expect(deriveStats(createFacts({ rateLimits: [] })).rateLimits).toEqual([]);
    });
  });
});
