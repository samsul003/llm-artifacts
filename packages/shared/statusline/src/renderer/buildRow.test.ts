import { describe, expect, it } from "vitest";
import { CONTEXT_SNAPSHOT_KIND, LEVEL, type StatuslineViewModel } from "../core/index.ts";
import { buildRow } from "./buildRow.ts";
import { DEFAULT_ROW_THEME, ROLE, SIDE, STYLE_KIND, VIEW_FIELD } from "./constants.ts";
import type { RowTheme } from "./types.ts";

const view: StatuslineViewModel = {
  folder: "learning-topics",
  branch: "main",
  model: "claude-sonnet-5-5",
  tokens: "↑46 ↓12.2k",
  cache: "♻7.2M ✔99.7%",
  cost: "~$0.42",
  compaction: "▶",
  context: { kind: CONTEXT_SNAPSHOT_KIND.KNOWN, text: "338k/1M ◔33.8%", level: LEVEL.MEDIUM },
  rateLimits: [{ label: "5h", value: { text: "14%", level: LEVEL.LOW } }]
};

function role(text: string, name: (typeof ROLE)[keyof typeof ROLE]) {
  return { spans: [{ text, style: { kind: STYLE_KIND.ROLE, role: name } }] };
}

describe("buildRow with the default theme", () => {
  it("puts the folder, branch and model on the left, and the stats on the right, in order", () => {
    expect(buildRow(view, DEFAULT_ROW_THEME)).toEqual({
      left: [
        role("learning-topics", ROLE.FOLDER),
        role("main", ROLE.PLAIN),
        role("claude-sonnet-5-5", ROLE.MODEL)
      ],
      right: [
        role("↑46 ↓12.2k", ROLE.PLAIN),
        role("♻7.2M ✔99.7%", ROLE.MUTED),
        role("~$0.42", ROLE.PLAIN),
        {
          spans: [
            { text: "338k/1M ◔33.8%", style: { kind: STYLE_KIND.LEVEL, level: LEVEL.MEDIUM } }
          ]
        },
        role("▶", ROLE.PLAIN),
        {
          spans: [
            { text: "5h:", style: { kind: STYLE_KIND.ROLE, role: ROLE.PLAIN } },
            { text: "14%", style: { kind: STYLE_KIND.LEVEL, level: LEVEL.LOW } }
          ]
        }
      ]
    });
  });

  it("leaves out what the view model has no text for", () => {
    const bare: StatuslineViewModel = {
      ...view,
      branch: null,
      model: null,
      cost: null,
      compaction: null,
      rateLimits: []
    };

    expect(buildRow(bare, DEFAULT_ROW_THEME)).toEqual({
      left: [role("learning-topics", ROLE.FOLDER)],
      right: [
        role("↑46 ↓12.2k", ROLE.PLAIN),
        role("♻7.2M ✔99.7%", ROLE.MUTED),
        {
          spans: [
            { text: "338k/1M ◔33.8%", style: { kind: STYLE_KIND.LEVEL, level: LEVEL.MEDIUM } }
          ]
        }
      ]
    });
  });

  it("draws an unknown context in the color of level low, as the hosts do today", () => {
    const unknown: StatuslineViewModel = {
      ...view,
      context: { kind: CONTEXT_SNAPSHOT_KIND.UNKNOWN, text: "∅/82k" }
    };

    expect(buildRow(unknown, DEFAULT_ROW_THEME).right[3]).toEqual({
      spans: [{ text: "∅/82k", style: { kind: STYLE_KIND.LEVEL, level: LEVEL.LOW } }]
    });
  });
});

describe("buildRow with another theme", () => {
  it("places and styles the fields as the theme says, and sorts them by position", () => {
    const theme: RowTheme = {
      ...DEFAULT_ROW_THEME,
      name: "model on the right",
      placements: [
        {
          field: VIEW_FIELD.MODEL,
          side: SIDE.RIGHT,
          position: 2,
          styles: [{ span: 1, kind: STYLE_KIND.ROLE, role: ROLE.MUTED }]
        },
        {
          field: VIEW_FIELD.FOLDER,
          side: SIDE.LEFT,
          position: 1,
          styles: [{ span: 1, kind: STYLE_KIND.ROLE, role: ROLE.FOLDER }]
        },
        {
          field: VIEW_FIELD.TOKENS,
          side: SIDE.RIGHT,
          position: 1,
          styles: [{ span: 1, kind: STYLE_KIND.ROLE, role: ROLE.PLAIN }]
        }
      ]
    };

    expect(buildRow(view, theme)).toEqual({
      left: [role("learning-topics", ROLE.FOLDER)],
      right: [role("↑46 ↓12.2k", ROLE.PLAIN), role("claude-sonnet-5-5", ROLE.MUTED)]
    });
  });
});
