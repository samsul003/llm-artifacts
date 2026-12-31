import { describe, expect, it } from "vitest";
import type { TokenUsage } from "../../types.ts";
import { ZERO_TOKEN_USAGE } from "../constants.ts";
import { enrichTokenTotals } from "./enrichTokenTotals.ts";

const first: TokenUsage = { input: 10, output: 5, cacheRead: 100, cacheWrite: 1 };
const second: TokenUsage = { input: 2, output: 3, cacheRead: 50, cacheWrite: 4 };
const third: TokenUsage = { input: 7, output: 1, cacheRead: 9, cacheWrite: 2 };

describe("enrichTokenTotals", () => {
  it("adds every kind of token over all the usages", () => {
    expect(enrichTokenTotals([first, second, third])).toEqual({
      input: 19,
      output: 9,
      cacheRead: 159,
      cacheWrite: 7
    });
  });

  it("is zero when there are no usages", () => {
    expect(enrichTokenTotals([])).toEqual(ZERO_TOKEN_USAGE);
  });

  it("is the usage itself when there is one", () => {
    expect(enrichTokenTotals([first])).toEqual(first);
  });

  it("gives the same total whatever the order", () => {
    expect(enrichTokenTotals([third, first, second])).toEqual(
      enrichTokenTotals([first, second, third])
    );
  });

  it("changes none of the usages", () => {
    enrichTokenTotals([first, second]);

    expect(first).toEqual({ input: 10, output: 5, cacheRead: 100, cacheWrite: 1 });
    expect(second).toEqual({ input: 2, output: 3, cacheRead: 50, cacheWrite: 4 });
  });
});

describe("ZERO_TOKEN_USAGE", () => {
  it("is a usage of no tokens", () => {
    expect(ZERO_TOKEN_USAGE).toEqual({ input: 0, output: 0, cacheRead: 0, cacheWrite: 0 });
  });
});
