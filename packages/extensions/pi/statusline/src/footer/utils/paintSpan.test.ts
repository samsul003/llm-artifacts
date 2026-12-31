import { DEFAULT_COLOR_TABLE, LEVEL, ROLE, STYLE_KIND } from "@llm-artifacts/statusline";
import { describe, expect, it } from "vitest";
import type { Painter } from "../types.ts";
import { paintSpan } from "./paintSpan.ts";

const painter: Painter = {
  hex: (hex, text) => `{${hex}}${text}`,
  theme: (color, text) => `(${color})${text}`
};

const options = { painter, colors: DEFAULT_COLOR_TABLE };

describe("paintSpan", () => {
  it("paints the role plain with the theme color text", () => {
    const span = { text: "↑46 ↓12", style: { kind: STYLE_KIND.ROLE, role: ROLE.PLAIN } };

    expect(paintSpan(span, options)).toBe("(text)↑46 ↓12");
  });

  it("paints the role muted with the theme color muted", () => {
    const span = { text: "♻7.2M", style: { kind: STYLE_KIND.ROLE, role: ROLE.MUTED } };

    expect(paintSpan(span, options)).toBe("(muted)♻7.2M");
  });

  it("paints the roles folder and model with their hex of the color table", () => {
    const folder = { text: "llm", style: { kind: STYLE_KIND.ROLE, role: ROLE.FOLDER } };
    const model = { text: "sonnet", style: { kind: STYLE_KIND.ROLE, role: ROLE.MODEL } };

    expect(paintSpan(folder, options)).toBe("{#afafff}llm");
    expect(paintSpan(model, options)).toBe("{#87d7ff}sonnet");
  });

  it("paints a level with the hex of that level", () => {
    const span = { text: "52%", style: { kind: STYLE_KIND.LEVEL, level: LEVEL.HIGH } };

    expect(paintSpan(span, options)).toBe("{#ffd75f}52%");
  });
});
