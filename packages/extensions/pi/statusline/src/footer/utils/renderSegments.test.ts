import { describe, expect, it } from "vitest";
import { FOOTER_COLOR_KIND } from "../constants.ts";
import type { Painter, Segment } from "../types.ts";
import { renderSegments } from "./renderSegments.ts";

const painter: Painter = {
  hex: (hex, text) => `{${hex}}${text}`,
  theme: (color, text) => `(${color})${text}`
};

function createHexSegment(text: string | null): Segment {
  return { text, color: { kind: FOOTER_COLOR_KIND.HEX, hex: "#ffffff" } };
}

function createThemeSegment(text: string | null): Segment {
  return { text, color: { kind: FOOTER_COLOR_KIND.THEME, name: "text" } };
}

describe("renderSegments", () => {
  it("paints each segment by the kind of its color and joins them with a space", () => {
    expect(renderSegments([createHexSegment("folder"), createThemeSegment("main")], painter)).toBe(
      "{#ffffff}folder (text)main"
    );
  });

  it("leaves out a segment that has no text, with no extra space", () => {
    expect(
      renderSegments(
        [createHexSegment("folder"), createThemeSegment(null), createHexSegment("model")],
        painter
      )
    ).toBe("{#ffffff}folder {#ffffff}model");
  });

  it("leaves out a segment whose text is empty", () => {
    expect(renderSegments([createThemeSegment(""), createThemeSegment("main")], painter)).toBe(
      "(text)main"
    );
  });

  it("is empty without segments", () => {
    expect(renderSegments([], painter)).toBe("");
    expect(renderSegments([createThemeSegment(null)], painter)).toBe("");
  });
});
