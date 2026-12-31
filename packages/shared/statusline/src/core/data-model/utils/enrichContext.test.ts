import { describe, expect, it } from "vitest";
import { CONTEXT_SNAPSHOT_KIND } from "../../constants.ts";
import { LEVEL } from "../constants.ts";
import { enrichContext } from "./enrichContext.ts";

describe("enrichContext", () => {
  it("keeps an unavailable context as it is, with no level", () => {
    expect(enrichContext({ kind: CONTEXT_SNAPSHOT_KIND.UNAVAILABLE })).toEqual({
      kind: CONTEXT_SNAPSHOT_KIND.UNAVAILABLE
    });
  });

  it("keeps an unknown context as it is, with no level, because there is no percent to rate", () => {
    expect(enrichContext({ kind: CONTEXT_SNAPSHOT_KIND.UNKNOWN, contextWindow: 82_000 })).toEqual({
      kind: CONTEXT_SNAPSHOT_KIND.UNKNOWN
    });
  });

  it("adds the percent of the window and its level to a known context", () => {
    const usage = enrichContext({
      kind: CONTEXT_SNAPSHOT_KIND.KNOWN,
      contextWindow: 82_000,
      tokens: 43_000
    });

    expect(usage).toMatchObject({ kind: CONTEXT_SNAPSHOT_KIND.KNOWN, level: LEVEL.HIGH });
    expect(usage).toHaveProperty("percentUsed", expect.closeTo(52.44, 2));
  });

  it("rates an empty context as low", () => {
    expect(
      enrichContext({ kind: CONTEXT_SNAPSHOT_KIND.KNOWN, contextWindow: 100, tokens: 0 })
    ).toEqual({ kind: CONTEXT_SNAPSHOT_KIND.KNOWN, percentUsed: 0, level: LEVEL.LOW });
  });

  it("rates an overflowed context as full, with a percent above 100", () => {
    expect(
      enrichContext({ kind: CONTEXT_SNAPSHOT_KIND.KNOWN, contextWindow: 100, tokens: 130 })
    ).toEqual({ kind: CONTEXT_SNAPSHOT_KIND.KNOWN, percentUsed: 130, level: LEVEL.FULL });
  });
});
