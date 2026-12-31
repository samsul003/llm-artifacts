import { describe, expect, it } from "vitest";
import { CONTEXT_USAGE_KIND } from "../constants.ts";
import { formatContextUsage } from "./formatContextUsage.ts";

describe("formatContextUsage", () => {
  it("formats used, capacity, circle and percentage", () => {
    expect(
      formatContextUsage({ kind: CONTEXT_USAGE_KIND.KNOWN, tokens: 43_000, capacity: 81_920 })
    ).toBe("43k/82k ◑52.5%");
  });

  it("shows the unknown icon while the token count is unknown", () => {
    expect(formatContextUsage({ kind: CONTEXT_USAGE_KIND.UNKNOWN, capacity: 81_920 })).toBe(
      "∅/82k"
    );
  });

  it("shows the unknown icon twice without usage", () => {
    expect(formatContextUsage({ kind: CONTEXT_USAGE_KIND.UNAVAILABLE })).toBe("∅/∅");
  });
});
