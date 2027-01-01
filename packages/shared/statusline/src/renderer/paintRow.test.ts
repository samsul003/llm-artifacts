import { describe, expect, it } from "vitest";
import { LEVEL } from "../core/index.ts";
import {
  DEFAULT_COLOR_TABLE,
  DEFAULT_ROW_THEME,
  ROLE,
  SPAN_COLOR_KIND,
  STYLE_KIND
} from "./constants.ts";
import { paintRow } from "./paintRow.ts";
import type { HostPainter, StatuslineRow } from "./types.ts";

/** A painter whose output is a string that shows what the library asked of it. */
const STRING_PAINTER: HostPainter<string> = {
  paintText: (text, color) =>
    `${text}@${color.kind === SPAN_COLOR_KIND.HEX ? color.hex : color.kind}`,
  joinSpans: spans => spans.join("+"),
  joinSegments: (segments, gap) => segments.join(`/${gap}/`),
  placeSides: (left, right) => `${left}||${right}`
};

const ROW: StatuslineRow = {
  left: [
    { spans: [{ text: "dir", style: { kind: STYLE_KIND.ROLE, role: ROLE.FOLDER } }] },
    { spans: [{ text: "main", style: { kind: STYLE_KIND.ROLE, role: ROLE.PLAIN } }] }
  ],
  right: [
    {
      spans: [
        { text: "5h:", style: { kind: STYLE_KIND.ROLE, role: ROLE.PLAIN } },
        { text: "14%", style: { kind: STYLE_KIND.LEVEL, level: LEVEL.LOW } }
      ]
    }
  ]
};

describe("paintRow", () => {
  it("paints each span in its color, joins the spans and the segments, and places the sides", () => {
    const painted = paintRow(ROW, { painter: STRING_PAINTER, theme: DEFAULT_ROW_THEME });

    expect(painted).toBe(
      `dir@${DEFAULT_COLOR_TABLE.folder}/${DEFAULT_ROW_THEME.segmentGap}/main@plain` +
        `||5h:@plain+14%@${DEFAULT_COLOR_TABLE.levels[LEVEL.LOW]}`
    );
  });

  it("joins the segments with the gap and takes the colors of the theme it is given", () => {
    const theme = {
      ...DEFAULT_ROW_THEME,
      segmentGap: 3,
      colors: { ...DEFAULT_COLOR_TABLE, folder: "#000001" }
    };

    expect(paintRow(ROW, { painter: STRING_PAINTER, theme })).toContain("dir@#000001/3/main@plain");
  });

  it("gives the painter an empty list for a side with no segment", () => {
    expect(
      paintRow({ left: [], right: [] }, { painter: STRING_PAINTER, theme: DEFAULT_ROW_THEME })
    ).toBe("||");
  });
});
