import { ROLE, STYLE_KIND, type Role, type UISpan } from "@llm-artifacts/statusline";
import { THEME_COLOR } from "../constants.ts";
import type { PaintSpanOptions } from "../types.ts";

/** Paints text by its role: plain and muted follow the Pi theme, folder and model are hex colors. */
function paintRole(text: string, role: Role, options: PaintSpanOptions): string {
  const { painter, colors } = options;

  switch (role) {
    case ROLE.PLAIN:
      return painter.theme(THEME_COLOR.TEXT, text);
    case ROLE.MUTED:
      return painter.theme(THEME_COLOR.MUTED, text);
    case ROLE.FOLDER:
      return painter.hex(colors.folder, text);
    case ROLE.MODEL:
      return painter.hex(colors.model, text);
    default:
      role satisfies never;

      return text;
  }
}

/**
 * Paints one span of the shared row with the Pi painter.
 * @returns The text with the color codes of its role or level.
 */
export function paintSpan(span: UISpan, options: PaintSpanOptions): string {
  const { text, style } = span;

  switch (style.kind) {
    case STYLE_KIND.ROLE:
      return paintRole(text, style.role, options);
    case STYLE_KIND.LEVEL:
      return options.painter.hex(options.colors.levels[style.level], text);
    default:
      style satisfies never;

      return text;
  }
}
