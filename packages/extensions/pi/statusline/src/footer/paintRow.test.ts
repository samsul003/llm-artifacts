import {
  DEFAULT_ROW_THEME,
  LEVEL,
  ROLE,
  STYLE_KIND,
  type StatuslineRow
} from "@llm-artifacts/statusline";
import { describe, expect, it } from "vitest";
import { paintRow } from "./paintRow.ts";
import type { PaintRowOptions } from "./types.ts";

function plain(_color: string, text: string): string {
  return text;
}

const row: StatuslineRow = {
  left: [
    { spans: [{ text: "llm-artifacts", style: { kind: STYLE_KIND.ROLE, role: ROLE.FOLDER } }] },
    { spans: [{ text: "main", style: { kind: STYLE_KIND.ROLE, role: ROLE.PLAIN } }] }
  ],
  right: [
    { spans: [{ text: "♻2.1M", style: { kind: STYLE_KIND.ROLE, role: ROLE.MUTED } }] },
    {
      spans: [
        { text: "5h:", style: { kind: STYLE_KIND.ROLE, role: ROLE.PLAIN } },
        { text: "14%", style: { kind: STYLE_KIND.LEVEL, level: LEVEL.LOW } }
      ]
    }
  ]
};

const options: PaintRowOptions = { width: 60, theme: DEFAULT_ROW_THEME, colorize: plain };

// Removes the 256-color codes that `paintRow` writes itself
function stripColors(text: string): string {
  return text.replace(/\x1b\[[0-9;]*m/g, "");
}

describe("paintRow", () => {
  it("puts the left segments on the left and the right segments on the right edge", () => {
    const line = stripColors(paintRow(row, options));

    expect(line.startsWith("llm-artifacts main")).toBe(true);
    expect(line.endsWith("♻2.1M 5h:14%")).toBe(true);
    expect(line).toHaveLength(60);
  });

  it("joins the segments of a side with the gap of the theme and the spans of a segment with none", () => {
    const line = stripColors(
      paintRow(row, { ...options, theme: { ...DEFAULT_ROW_THEME, segmentGap: 3 } })
    );

    expect(line.startsWith("llm-artifacts   main")).toBe(true);
    expect(line.endsWith("♻2.1M   5h:14%")).toBe(true);
  });

  it("cuts the line to the width", () => {
    expect(stripColors(paintRow(row, { ...options, width: 20 }))).toHaveLength(20);
  });

  it("paints the folder in a hex 256-color code, whatever the Pi theme is", () => {
    expect(paintRow(row, options)).toContain("\x1b[38;5;147mllm-artifacts\x1b[39m");
  });

  it("hands the theme colors to `colorize`: text for the role plain, muted for the role muted", () => {
    const calls: string[] = [];

    function colorize(color: string, text: string): string {
      calls.push(`${color}:${text}`);

      return text;
    }

    paintRow(row, { ...options, colorize });

    expect(calls).toContain("text:main");
    expect(calls).toContain("muted:♻2.1M");
  });

  it("is empty on a side with no segments", () => {
    const line = stripColors(paintRow({ left: [], right: [] }, options));

    expect(line.trim()).toBe("");
  });
});
