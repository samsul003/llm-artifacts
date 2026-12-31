import { ROLE, STYLE_KIND } from "@llm-artifacts/statusline";
import type { RenderNode } from "claude-code";
import type { PaintSpanOptions } from "./types.ts";

/** Paints one span as an Ink `Text`: plain has no color, muted is dim, and the rest are hex colors. */
export function PaintSpan(props: PaintSpanOptions): RenderNode {
  const { span, options } = props;
  const { Text, theme } = options;
  const { text, style } = span;

  switch (style.kind) {
    case STYLE_KIND.ROLE:
      switch (style.role) {
        case ROLE.PLAIN:
          return <Text>{text}</Text>;
        case ROLE.MUTED:
          return <Text dimColor>{text}</Text>;
        case ROLE.FOLDER:
          return <Text color={theme.colors.folder}>{text}</Text>;
        case ROLE.MODEL:
          return <Text color={theme.colors.model}>{text}</Text>;
        default:
          style.role satisfies never;

          return <Text>{text}</Text>;
      }
    case STYLE_KIND.LEVEL:
      return <Text color={theme.colors.levels[style.level]}>{text}</Text>;
    default:
      style satisfies never;

      return <Text>{text}</Text>;
  }
}
