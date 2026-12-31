import type { RenderNode } from "claude-code";
import { PaintSegment } from "./PaintSegment.tsx";
import type { PaintRowOptions } from "./types.ts";

/**
 * Paints the shared row as the Claude Code status line: the left segments on the left, the right segments on the right edge.
 * @returns The Ink tree the engine draws.
 */
export function PaintRow(props: PaintRowOptions): RenderNode {
  const { row, options } = props;
  const { Box, columns, theme } = options;

  return (
    <Box width={columns} justifyContent="space-between">
      <Box gap={theme.segmentGap}>
        {row.left.map((segment, index) => (
          <PaintSegment key={String(index)} segment={segment} options={options} />
        ))}
      </Box>
      <Box gap={theme.segmentGap}>
        {row.right.map((segment, index) => (
          <PaintSegment key={String(index)} segment={segment} options={options} />
        ))}
      </Box>
    </Box>
  );
}
