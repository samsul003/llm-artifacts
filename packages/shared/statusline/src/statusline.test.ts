import { describe, expect, expectTypeOf, it } from "vitest";
import { buildSnapshot, type HostRecord } from "./adapter/index.ts";
import { buildViewModel } from "./core/index.ts";
import { buildRow, DEFAULT_ROW_THEME, paintRow, type HostPainter } from "./renderer/index.ts";
import { statusline } from "./statusline.ts";

/** A painter that writes the text as it is, with spaces for the gap and `left||right` for the sides. */
const TEXT_PAINTER: HostPainter<string> = {
  paintText: text => text,
  joinSpans: spans => spans.join(""),
  joinSegments: (segments, gap) => segments.join(" ".repeat(gap)),
  placeSides: (left, right) => `${left}||${right}`
};

const record = {
  directory: "/Users/me/llm-artifacts",
  branch: "main",
  model: "sonnet-5-5",
  usages: [{ input: 10, output: 5, cacheRead: 0, cacheWrite: 0 }],
  context: { contextWindow: 82_000, tokens: 43_000 },
  autoCompaction: true
};

describe("statusline", () => {
  it("paints the row of a record by the snapshot, the pipeline, the row and the painter, in that order", () => {
    expect(statusline(record, TEXT_PAINTER)).toEqual(
      paintRow(buildRow(buildViewModel(buildSnapshot(record)), DEFAULT_ROW_THEME), {
        painter: TEXT_PAINTER,
        theme: DEFAULT_ROW_THEME
      })
    );
  });

  it("puts the folder on the left and the compaction icon on the right", () => {
    const [left = "", right = ""] = statusline(record, TEXT_PAINTER).split("||");

    expect(left.startsWith("llm-artifacts")).toBe(true);
    expect(right.endsWith("▶")).toBe(true);
  });

  it("paints each record with the painter it is given, so a host can make one for each render", () => {
    const upperPainter: HostPainter<string> = {
      ...TEXT_PAINTER,
      paintText: text => text.toUpperCase()
    };

    expect(statusline({ ...record, autoCompaction: false }, TEXT_PAINTER).endsWith("⏸")).toBe(true);
    expect(statusline(record, upperPainter).startsWith("LLM-ARTIFACTS")).toBe(true);
  });

  it("returns what the painter makes, whatever type that is", () => {
    const countPainter: HostPainter<number> = {
      paintText: text => text.length,
      joinSpans: spans => spans.reduce((sum, length) => sum + length, 0),
      joinSegments: segments => segments.reduce((sum, length) => sum + length, 0),
      placeSides: (left, right) => left + right
    };

    expect(statusline(record, countPainter)).toBeGreaterThan(0);
  });

  it("takes the host record and the painter, and infers the output type from the painter", () => {
    expectTypeOf(statusline<string>)
      .parameter(0)
      .toEqualTypeOf<HostRecord>();
    expectTypeOf(statusline(record, TEXT_PAINTER)).toEqualTypeOf<string>();
  });
});
