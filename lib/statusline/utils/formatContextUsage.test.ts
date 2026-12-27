import { describe, expect, it } from "vitest";
import { formatContextUsage } from "./formatContextUsage.ts";

describe("formatContextUsage", () => {
  it("formats used, window, circle and percentage", () => {
    expect(formatContextUsage({ tokens: 43_000, contextWindow: 81_920 })).toBe("43k/82k ◑52.5%");
  });

  it("shows the unknown icon while the token count is unknown", () => {
    expect(formatContextUsage({ tokens: null, contextWindow: 81_920 })).toBe("∅/82k");
    expect(formatContextUsage({ contextWindow: 81_920 })).toBe("∅/82k");
  });

  it("shows the unknown icon twice without usage", () => {
    expect(formatContextUsage(undefined)).toBe("∅/∅");
  });
});
