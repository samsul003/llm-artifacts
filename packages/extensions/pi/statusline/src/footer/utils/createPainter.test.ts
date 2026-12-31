import { describe, expect, it } from "vitest";
import { createPainter } from "./createPainter.ts";

describe("createPainter", () => {
  it("paints a hex color as a 256-color code, whatever the theme is", () => {
    const painter = createPainter((_color, text) => `[theme]${text}`);

    expect(painter.hex("#afafff", "llm-artifacts")).toBe("\x1b[38;5;147mllm-artifacts\x1b[39m");
  });

  it("paints a theme color with the colorizer it was given", () => {
    const calls: string[] = [];
    const painter = createPainter((color, text) => {
      calls.push(`${color}:${text}`);

      return `<${text}>`;
    });

    expect(painter.theme("muted", "♻2.1M")).toBe("<♻2.1M>");
    expect(calls).toEqual(["muted:♻2.1M"]);
  });
});
