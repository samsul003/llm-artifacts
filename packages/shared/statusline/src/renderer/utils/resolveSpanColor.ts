import { ROLE, SPAN_COLOR_KIND, STYLE_KIND } from "../constants.ts";
import type { ColorTable, Role, SpanColor, UISegmentStyle } from "../types.ts";

/** A role is the plain or muted color of the host, or a hex color of the table. */
function resolveRoleColor(role: Role, colors: ColorTable): SpanColor {
  switch (role) {
    case ROLE.PLAIN:
      return { kind: SPAN_COLOR_KIND.PLAIN };
    case ROLE.MUTED:
      return { kind: SPAN_COLOR_KIND.MUTED };
    case ROLE.FOLDER:
      return { kind: SPAN_COLOR_KIND.HEX, hex: colors.folder };
    case ROLE.MODEL:
      return { kind: SPAN_COLOR_KIND.HEX, hex: colors.model };
    default:
      return role satisfies never;
  }
}

/**
 * Turns the style of a span into the color a host applies, so no host looks up a hex color or switches on a role.
 * @param style The style of the span in the row.
 * @param colors The hex colors of the theme.
 */
export function resolveSpanColor(style: UISegmentStyle, colors: ColorTable): SpanColor {
  switch (style.kind) {
    case STYLE_KIND.ROLE:
      return resolveRoleColor(style.role, colors);
    case STYLE_KIND.LEVEL:
      return { kind: SPAN_COLOR_KIND.HEX, hex: colors.levels[style.level] };
    default:
      return style satisfies never;
  }
}
