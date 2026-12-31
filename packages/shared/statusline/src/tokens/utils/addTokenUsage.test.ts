import { describe, expect, it } from "vitest";
import { ZERO_TOKEN_USAGE } from "../constants.ts";
import type { SessionTokenUsage } from "../types.ts";
import { addTokenUsage } from "./addTokenUsage.ts";

const first: SessionTokenUsage = { input: 10, output: 5, cacheRead: 100, cacheWrite: 1 };
const second: SessionTokenUsage = { input: 2, output: 3, cacheRead: 50, cacheWrite: 4 };
const third: SessionTokenUsage = { input: 7, output: 1, cacheRead: 9, cacheWrite: 2 };

describe("addTokenUsage", () => {
  it("adds every kind of token and changes neither argument", () => {
    expect(addTokenUsage(first, second)).toEqual({
      input: 12,
      output: 8,
      cacheRead: 150,
      cacheWrite: 5
    });
    expect(first).toEqual({ input: 10, output: 5, cacheRead: 100, cacheWrite: 1 });
    expect(second).toEqual({ input: 2, output: 3, cacheRead: 50, cacheWrite: 4 });
  });

  it("leaves a usage unchanged when it adds ZERO_TOKEN_USAGE on either side", () => {
    expect(addTokenUsage(ZERO_TOKEN_USAGE, first)).toEqual(first);
    expect(addTokenUsage(first, ZERO_TOKEN_USAGE)).toEqual(first);
  });

  it("gives the same total whatever the grouping", () => {
    expect(addTokenUsage(addTokenUsage(first, second), third)).toEqual(
      addTokenUsage(first, addTokenUsage(second, third))
    );
  });

  it("makes a total a fold: the entries reduce from ZERO_TOKEN_USAGE", () => {
    expect([first, second, third].reduce(addTokenUsage, ZERO_TOKEN_USAGE)).toEqual({
      input: 19,
      output: 9,
      cacheRead: 159,
      cacheWrite: 7
    });
  });
});

describe("ZERO_TOKEN_USAGE", () => {
  it("is a usage of no tokens", () => {
    expect(ZERO_TOKEN_USAGE).toEqual({ input: 0, output: 0, cacheRead: 0, cacheWrite: 0 });
  });
});
