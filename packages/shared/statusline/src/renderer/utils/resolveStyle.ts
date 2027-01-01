import type { Level } from "../../core/index.ts";
import { STYLE_KIND } from "../constants.ts";
import type { FieldStyle, UISegmentStyle } from "../types.ts";

/**
 * Turns the style of a theme into the style of a span: a style by the level of the text takes that level.
 * @param style The style the theme gives to the span.
 * @param valueLevel The level that comes with the text in the view model, when it has one.
 * @throws When the style takes the level of a text that has none.
 */
export function resolveStyle(style: FieldStyle, valueLevel: Level | undefined): UISegmentStyle {
  switch (style.kind) {
    case STYLE_KIND.ROLE:
      return { kind: STYLE_KIND.ROLE, role: style.role };
    case STYLE_KIND.LEVEL:
      return { kind: STYLE_KIND.LEVEL, level: style.level };
    case STYLE_KIND.VALUE_LEVEL:
      if (valueLevel === undefined) {
        throw new Error("The style takes the level of a text with no level");
      }

      return { kind: STYLE_KIND.LEVEL, level: valueLevel };
    default:
      return style satisfies never;
  }
}
