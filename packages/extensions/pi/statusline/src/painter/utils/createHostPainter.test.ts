import { visibleWidth } from "@earendil-works/pi-tui";
import { SPAN_COLOR_KIND } from "@llm-artifacts/statusline";
import { describe, expect, it } from "vitest";
import { createHostPainter } from "./createHostPainter.ts";

function tagTheme(color: string, text: string): string {
  return `(${color})${text}`;
}

const painter = createHostPainter({ width: 20, colorize: tagTheme });

// Removes the 256-color codes that the painter writes itself
function stripColors(text: string): string {
  return text.replace(/\x1b\[[0-9;]*m/g, "");
}

describe("createHostPainter", () => {
  it("paints the plain color with the theme color text", () => {
    expect(painter.paintText("main", { kind: SPAN_COLOR_KIND.PLAIN })).toBe("(text)main");
  });

  it("paints the muted color with the theme color muted", () => {
    expect(painter.paintText("♻2.1M", { kind: SPAN_COLOR_KIND.MUTED })).toBe("(muted)♻2.1M");
  });

  it("paints a hex color as a 256-color code, whatever the Pi theme is", () => {
    expect(painter.paintText("llm-artifacts", { kind: SPAN_COLOR_KIND.HEX, hex: "#afafff" })).toBe(
      "\x1b[38;5;147mllm-artifacts\x1b[39m"
    );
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

  it("cuts the line to the width when the sides do not fit", () => {
    const narrow = createHostPainter({ width: 10, colorize: tagTheme });

    expect(visibleWidth(stripColors(narrow.placeSides("llm-artifacts main", "5h:14%")))).toBe(10);
  });

  it("gives an empty line for two empty sides", () => {
    expect(painter.placeSides("", "").trim()).toBe("");
  });
});
