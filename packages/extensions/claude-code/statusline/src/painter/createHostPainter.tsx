import { SPAN_COLOR_KIND, type HostPainter } from "@llm-artifacts/statusline";
import type { RenderNode } from "claude-code";
import type { CreateHostPainterOptions } from "./types.ts";

/**
 * Builds the painter of the Claude Code status line for one render, because the Ink components and the columns come with each render event.
 * @returns The painter that the library calls: Ink nodes, with the right side on the right edge of the columns.
 */
export function createHostPainter(options: CreateHostPainterOptions): HostPainter<RenderNode> {
  const { Box, Text, columns } = options;

  return {
    paintText: (text, color) => {
      switch (color.kind) {
        case SPAN_COLOR_KIND.PLAIN:
          return <Text>{text}</Text>;
        case SPAN_COLOR_KIND.MUTED:
          return <Text dimColor>{text}</Text>;
        case SPAN_COLOR_KIND.HEX:
          return <Text color={color.hex}>{text}</Text>;
        default:
          return color satisfies never;
      }
    },
    joinSpans: spans => {
      const [first] = spans;

      if (spans.length === 1 && first !== undefined) return first;

      return <Text>{...spans}</Text>;
    },
    joinSegments: (segments, gap) => <Box gap={gap}>{...segments}</Box>,
    placeSides: (left, right) => (
      <Box width={columns} justifyContent="space-between">
        {left}
        {right}
      </Box>
    )
  };
}
