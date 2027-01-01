import { describe, expect, it } from "vitest";
import { LEVEL } from "../../data-model/index.ts";
import { CONTEXT_SNAPSHOT_KIND } from "../../constants.ts";
import { transformContextUsage } from "./transformContextUsage.ts";

describe("transformContextUsage", () => {
  it("shows an unavailable context as two unknown marks, with no level", () => {
    expect(
      transformContextUsage(
        { kind: CONTEXT_SNAPSHOT_KIND.UNAVAILABLE },
        { kind: CONTEXT_SNAPSHOT_KIND.UNAVAILABLE }
      )
    ).toEqual({ kind: CONTEXT_SNAPSHOT_KIND.UNAVAILABLE, text: "∅/∅" });
  });

  it("shows an unknown context as the window with an unknown mark for the tokens, with no level", () => {
    expect(
      transformContextUsage(
        { kind: CONTEXT_SNAPSHOT_KIND.UNKNOWN, contextWindow: 82_000 },
        { kind: CONTEXT_SNAPSHOT_KIND.UNKNOWN }
      )
    ).toEqual({ kind: CONTEXT_SNAPSHOT_KIND.UNKNOWN, text: "∅/82k" });
  });

  it("shows a known context as tokens over window, a circle and the percent, with its level", () => {
    expect(
      transformContextUsage(
        { kind: CONTEXT_SNAPSHOT_KIND.KNOWN, contextWindow: 82_000, tokens: 43_000 },
        {
          kind: CONTEXT_SNAPSHOT_KIND.KNOWN,
          percentUsed: (43_000 / 82_000) * 100,
          level: LEVEL.HIGH
        }
      )
    ).toEqual({ kind: CONTEXT_SNAPSHOT_KIND.KNOWN, text: "43k/82k ◑52.4%", level: LEVEL.HIGH });
  });

  it.each([
    [0, "○"],
    [25, "◔"],
    [50, "◑"],
    [75, "◕"],
    [100, "●"],
    [130, "●"]
  ])("fills the circle for %s percent: %s", (percent, icon) => {
    const view = transformContextUsage(
      { kind: CONTEXT_SNAPSHOT_KIND.KNOWN, contextWindow: 100, tokens: percent },
      { kind: CONTEXT_SNAPSHOT_KIND.KNOWN, percentUsed: percent, level: LEVEL.LOW }
    );

    expect(view.text).toContain(icon);
  });

  it("throws when the context is known and its usage is not", () => {
    expect(() =>
      transformContextUsage(
        { kind: CONTEXT_SNAPSHOT_KIND.KNOWN, contextWindow: 100, tokens: 10 },
        { kind: CONTEXT_SNAPSHOT_KIND.UNAVAILABLE }
      )
    ).toThrow("known");
  });
});
