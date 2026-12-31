import { describe, expect, it } from "vitest";
import { LEVEL } from "../../data-model/index.ts";
import { transformRateLimit } from "./transformRateLimit.ts";

describe("transformRateLimit", () => {
  it("keeps the label and shows the percent as a rounded value with its level", () => {
    expect(
      transformRateLimit({ limit: { label: "5h", percentUsed: 14.4 }, level: LEVEL.LOW })
    ).toEqual({ label: "5h", value: { text: "14%", level: LEVEL.LOW } });
  });

  it("rounds half up", () => {
    expect(
      transformRateLimit({ limit: { label: "7d", percentUsed: 79.5 }, level: LEVEL.CRITICAL })
    ).toEqual({ label: "7d", value: { text: "80%", level: LEVEL.CRITICAL } });
  });
});
