import { describe, expect, it } from "vitest";
import { CONTEXT_SNAPSHOT_KIND } from "../../core/index.ts";
import { buildContextSnapshot } from "./buildContextSnapshot.ts";

describe("buildContextSnapshot", () => {
  it("is unavailable when the host reports no context", () => {
    expect(buildContextSnapshot(undefined)).toEqual({ kind: CONTEXT_SNAPSHOT_KIND.UNAVAILABLE });
  });

  it("is unknown while the host reports the window and no tokens", () => {
    expect(buildContextSnapshot({ contextWindow: 82_000 })).toEqual({
      kind: CONTEXT_SNAPSHOT_KIND.UNKNOWN,
      contextWindow: 82_000
    });
  });

  it("is known when the host reports the window and the tokens", () => {
    expect(buildContextSnapshot({ contextWindow: 82_000, tokens: 43_000 })).toEqual({
      kind: CONTEXT_SNAPSHOT_KIND.KNOWN,
      contextWindow: 82_000,
      tokens: 43_000
    });
  });

  it("is known when the tokens are 0", () => {
    expect(buildContextSnapshot({ contextWindow: 100, tokens: 0 })).toEqual({
      kind: CONTEXT_SNAPSHOT_KIND.KNOWN,
      contextWindow: 100,
      tokens: 0
    });
  });
});
