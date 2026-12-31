import { describe, expect, it } from "vitest";
import { CONTEXT_USAGE_KIND } from "../constants.ts";
import { normalizeContextUsage } from "./normalizeContextUsage.ts";

describe("normalizeContextUsage", () => {
  it("is unavailable without usage", () => {
    expect(normalizeContextUsage(undefined)).toEqual({ kind: CONTEXT_USAGE_KIND.UNAVAILABLE });
  });

  it("is unknown while the token count is null or missing", () => {
    const unknown = { kind: CONTEXT_USAGE_KIND.UNKNOWN, capacity: 80_000 };

    expect(normalizeContextUsage({ tokens: null, contextWindow: 80_000 })).toEqual(unknown);
    expect(normalizeContextUsage({ contextWindow: 80_000 })).toEqual(unknown);
  });

  it("is known when the token count is a number, and keeps the capacity", () => {
    expect(normalizeContextUsage({ tokens: 43_000, contextWindow: 80_000 })).toEqual({
      kind: CONTEXT_USAGE_KIND.KNOWN,
      tokens: 43_000,
      capacity: 80_000
    });
  });

  it("treats 0 tokens as known", () => {
    expect(normalizeContextUsage({ tokens: 0, contextWindow: 80_000 })).toEqual({
      kind: CONTEXT_USAGE_KIND.KNOWN,
      tokens: 0,
      capacity: 80_000
    });
  });
});
