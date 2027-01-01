import { describe, expect, it } from "vitest";
import { LEVEL } from "../../core/index.ts";
import { DEFAULT_COLOR_TABLE, ROLE, SPAN_COLOR_KIND, STYLE_KIND } from "../constants.ts";
import { resolveSpanColor } from "./resolveSpanColor.ts";

describe("resolveSpanColor", () => {
  it("leaves the plain role to the host", () => {
    expect(
      resolveSpanColor({ kind: STYLE_KIND.ROLE, role: ROLE.PLAIN }, DEFAULT_COLOR_TABLE)
    ).toEqual({ kind: SPAN_COLOR_KIND.PLAIN });
  });

  it("leaves the muted role to the host", () => {
    expect(
      resolveSpanColor({ kind: STYLE_KIND.ROLE, role: ROLE.MUTED }, DEFAULT_COLOR_TABLE)
    ).toEqual({ kind: SPAN_COLOR_KIND.MUTED });
  });

  it("takes the hex of the role folder from the color table", () => {
    expect(
      resolveSpanColor({ kind: STYLE_KIND.ROLE, role: ROLE.FOLDER }, DEFAULT_COLOR_TABLE)
    ).toEqual({ kind: SPAN_COLOR_KIND.HEX, hex: DEFAULT_COLOR_TABLE.folder });
  });

  it("takes the hex of the role model from the color table", () => {
    expect(
      resolveSpanColor({ kind: STYLE_KIND.ROLE, role: ROLE.MODEL }, DEFAULT_COLOR_TABLE)
    ).toEqual({ kind: SPAN_COLOR_KIND.HEX, hex: DEFAULT_COLOR_TABLE.model });
  });

  it("takes the hex of a level from the color table", () => {
    expect(
      resolveSpanColor({ kind: STYLE_KIND.LEVEL, level: LEVEL.CRITICAL }, DEFAULT_COLOR_TABLE)
    ).toEqual({ kind: SPAN_COLOR_KIND.HEX, hex: DEFAULT_COLOR_TABLE.levels[LEVEL.CRITICAL] });
  });

  it("uses the colors of the table it is given", () => {
    const colors = { ...DEFAULT_COLOR_TABLE, folder: "#000001" };

    expect(resolveSpanColor({ kind: STYLE_KIND.ROLE, role: ROLE.FOLDER }, colors)).toEqual({
      kind: SPAN_COLOR_KIND.HEX,
      hex: "#000001"
    });
  });
});
