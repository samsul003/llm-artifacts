import { describe, expect, it } from "vitest";
import { LEVEL } from "../../core/index.ts";
import { ROLE, STYLE_KIND } from "../constants.ts";
import { resolveStyle } from "./resolveStyle.ts";

describe("resolveStyle", () => {
  it("keeps a role style", () => {
    expect(resolveStyle({ span: 1, kind: STYLE_KIND.ROLE, role: ROLE.MUTED }, undefined)).toEqual({
      kind: STYLE_KIND.ROLE,
      role: ROLE.MUTED
    });
  });

  it("keeps a fixed level style, whatever level the text has", () => {
    expect(
      resolveStyle({ span: 1, kind: STYLE_KIND.LEVEL, level: LEVEL.LOW }, LEVEL.CRITICAL)
    ).toEqual({ kind: STYLE_KIND.LEVEL, level: LEVEL.LOW });
  });

  it("turns the value level into the level that comes with the text", () => {
    expect(resolveStyle({ span: 2, kind: STYLE_KIND.VALUE_LEVEL }, LEVEL.HIGH)).toEqual({
      kind: STYLE_KIND.LEVEL,
      level: LEVEL.HIGH
    });
  });

  it("throws when the style takes the level of a text that has none", () => {
    expect(() => resolveStyle({ span: 1, kind: STYLE_KIND.VALUE_LEVEL }, undefined)).toThrow(
      "level"
    );
  });
});
