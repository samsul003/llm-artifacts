import { describe, expect, it } from "vitest";
import { getContextUsageIcon } from "./getContextUsageIcon.ts";

describe("getContextUsageIcon", () => {
  it("returns the empty circle at 0%", () => {
    expect(getContextUsageIcon(0)).toBe("○");
  });

  it("returns the half circle around 50%", () => {
    expect(getContextUsageIcon(52.5)).toBe("◑");
  });

  it("returns the full circle at 100% and above", () => {
    expect(getContextUsageIcon(130)).toBe("●");
  });
});
