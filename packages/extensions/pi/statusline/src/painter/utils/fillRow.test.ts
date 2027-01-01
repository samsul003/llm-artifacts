import { visibleWidth } from "@earendil-works/pi-tui";
import { describe, expect, it } from "vitest";
import { fillRow } from "./fillRow.ts";

describe("fillRow", () => {
  it("puts the right side on the right edge", () => {
    expect(fillRow({ left: "ab", right: "cd", width: 10 })).toBe("ab      cd");
  });

  it("keeps one space between the sides when they just fit", () => {
    expect(fillRow({ left: "abcd", right: "efgh", width: 9 })).toBe("abcd efgh");
  });

  it("cuts the row to the width when the sides do not fit", () => {
    expect(visibleWidth(fillRow({ left: "abcdef", right: "ghijkl", width: 8 }))).toBe(8);
  });

  it("counts the visible width, not the color codes", () => {
    const left = "\x1b[38;5;147mab\x1b[39m";

    expect(fillRow({ left, right: "cd", width: 10 })).toBe(`${left}      cd`);
  });
});
