import { describe, expect, it } from "vitest";
import { transformCost } from "./transformCost.ts";

describe("transformCost", () => {
  it("shows the cost with a symbol and no space, in the format of the locale", () => {
    expect(transformCost(0.424)).toMatch(/^~\S*0[.,]42\S*$/u);
  });

  it("shows a cost of 0 as a cost, because the host decides what 0 means", () => {
    expect(transformCost(0)).toMatch(/^~\S*0[.,]00\S*$/u);
  });

  it("is null when there is no cost to show", () => {
    expect(transformCost(null)).toBeNull();
  });
});
