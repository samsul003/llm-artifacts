import { visibleWidth } from "@earendil-works/pi-tui";
import { SPAN_COLOR_KIND } from "@llm-artifacts/statusline";
import { describe, expect, it } from "vitest";
import { createHostPainter } from "./createHostPainter.ts";

function tagTheme(color: string, text: string): string {
  return `(${color})${text}`;
}

const painter = createHostPainter({ width: 20, colorize: tagTheme });

describe("createHostPainter", () => {
  it("paints the plain color with the theme color text", () => {
    expect(painter.paintText("main", { kind: SPAN_COLOR_KIND.PLAIN })).toBe("(text)main");
  });

  it("paints the muted color with the theme color muted", () => {
    expect(painter.paintText("♻2.1M", { kind: SPAN_COLOR_KIND.MUTED })).toBe("(muted)♻2.1M");
  });

  it("joins the spans of a segment with no space", () => {
    expect(painter.joinSpans(["5h:", "14%"])).toBe("5h:14%");
  });

  it("joins the segments of a side with the gap", () => {
    expect(painter.joinSegments(["llm-artifacts", "main"], 3)).toBe("llm-artifacts   main");
  });

  it("puts the right side on the right edge of the width", () => {
    const wide = createHostPainter({ width: 40, colorize: tagTheme });
    const line = wide.placeSides("llm-artifacts main", "5h:14%");

    expect(line.startsWith("llm-artifacts main")).toBe(true);
    expect(line.endsWith("5h:14%")).toBe(true);
    expect(visibleWidth(line)).toBe(40);
  });

  it("gives an empty line for two empty sides", () => {
    expect(painter.placeSides("", "").trim()).toBe("");
  });
});
