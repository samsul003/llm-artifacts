import { describe, expect, it } from "vitest";
import { CONTEXT_SNAPSHOT_KIND, LEVEL, type StatuslineViewModel } from "../../core/index.ts";
import { CONTEXT_CASE, ROLE, SIDE, STYLE_KIND, VIEW_FIELD } from "../constants.ts";
import type { FieldPlacement } from "../types.ts";
import { buildSegments } from "./buildSegments.ts";

const view: StatuslineViewModel = {
  folder: "llm-artifacts",
  branch: null,
  model: "sonnet-5-5",
  tokens: "↑46 ↓12",
  cache: "♻7.2M ✔99.7%",
  cost: null,
  compaction: null,
  context: { kind: CONTEXT_SNAPSHOT_KIND.KNOWN, text: "338k/1M ◔33.8%", level: LEVEL.MEDIUM },
  rateLimits: [
    { label: "5h", value: { text: "14%", level: LEVEL.LOW } },
    { label: "7d", value: { text: "24%", level: LEVEL.LOW } }
  ]
};

function createPlacement(field: FieldPlacement["field"], styles: FieldPlacement["styles"]) {
  return { field, side: SIDE.RIGHT, position: 1, styles };
}

describe("buildSegments", () => {
  it("makes one segment of one span from a text field, in the style of the theme", () => {
    const placement = createPlacement(VIEW_FIELD.TOKENS, [
      { span: 1, kind: STYLE_KIND.ROLE, role: ROLE.PLAIN }
    ]);

    expect(buildSegments(view, placement)).toEqual([
      {
        spans: [{ text: "↑46 ↓12", style: { kind: STYLE_KIND.ROLE, role: ROLE.PLAIN } }]
      }
    ]);
  });

  it("makes no segment from a field with no text", () => {
    const style = [{ span: 1, kind: STYLE_KIND.ROLE, role: ROLE.PLAIN }] as const;

    expect(buildSegments(view, createPlacement(VIEW_FIELD.BRANCH, [...style]))).toEqual([]);
    expect(buildSegments(view, createPlacement(VIEW_FIELD.COST, [...style]))).toEqual([]);
    expect(
      buildSegments({ ...view, folder: "" }, createPlacement(VIEW_FIELD.FOLDER, [...style]))
    ).toEqual([]);
  });

  it("styles a known context by the style for its case and by the level of its text", () => {
    const placement = createPlacement(VIEW_FIELD.CONTEXT, [
      { span: 1, contextCase: CONTEXT_CASE.KNOWN, kind: STYLE_KIND.VALUE_LEVEL },
      { span: 1, contextCase: CONTEXT_CASE.PLAIN, kind: STYLE_KIND.LEVEL, level: LEVEL.LOW }
    ]);

    expect(buildSegments(view, placement)).toEqual([
      {
        spans: [
          {
            text: "338k/1M ◔33.8%",
            style: { kind: STYLE_KIND.LEVEL, level: LEVEL.MEDIUM }
          }
        ]
      }
    ]);
  });

  it("styles an unavailable or unknown context by the style for the plain case", () => {
    const placement = createPlacement(VIEW_FIELD.CONTEXT, [
      { span: 1, contextCase: CONTEXT_CASE.KNOWN, kind: STYLE_KIND.VALUE_LEVEL },
      { span: 1, contextCase: CONTEXT_CASE.PLAIN, kind: STYLE_KIND.LEVEL, level: LEVEL.LOW }
    ]);
    const unknownView: StatuslineViewModel = {
      ...view,
      context: { kind: CONTEXT_SNAPSHOT_KIND.UNKNOWN, text: "∅/82k" }
    };

    expect(buildSegments(unknownView, placement)).toEqual([
      { spans: [{ text: "∅/82k", style: { kind: STYLE_KIND.LEVEL, level: LEVEL.LOW } }] }
    ]);
  });

  it("makes one segment per rate limit, with the label as span 1 and the value as span 2", () => {
    const placement = createPlacement(VIEW_FIELD.RATE_LIMITS, [
      { span: 1, kind: STYLE_KIND.ROLE, role: ROLE.PLAIN },
      { span: 2, kind: STYLE_KIND.VALUE_LEVEL }
    ]);

    expect(buildSegments(view, placement)).toEqual([
      {
        spans: [
          { text: "5h:", style: { kind: STYLE_KIND.ROLE, role: ROLE.PLAIN } },
          { text: "14%", style: { kind: STYLE_KIND.LEVEL, level: LEVEL.LOW } }
        ]
      },
      {
        spans: [
          { text: "7d:", style: { kind: STYLE_KIND.ROLE, role: ROLE.PLAIN } },
          { text: "24%", style: { kind: STYLE_KIND.LEVEL, level: LEVEL.LOW } }
        ]
      }
    ]);
  });

  it("makes no segment when there are no rate limits", () => {
    const placement = createPlacement(VIEW_FIELD.RATE_LIMITS, [
      { span: 1, kind: STYLE_KIND.ROLE, role: ROLE.PLAIN },
      { span: 2, kind: STYLE_KIND.VALUE_LEVEL }
    ]);

    expect(buildSegments({ ...view, rateLimits: [] }, placement)).toEqual([]);
  });

  it("throws when the theme has no style for a span of the field", () => {
    expect(() => buildSegments(view, createPlacement(VIEW_FIELD.TOKENS, []))).toThrow("tokens");
  });
});
