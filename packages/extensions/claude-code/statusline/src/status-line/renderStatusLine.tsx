import { DISPLAY_COLOR, type StatusDisplay } from "@llm-artifacts/statusline-core";
import type { RenderNode } from "claude-code";
import type { RenderStatusLineOptions } from "./types.ts";

/**
 * Draws the display as the Claude Code status line: folder, branch and model on the left, the stats on the right edge.
 * @returns The Ink tree the engine draws.
 */
export function renderStatusLine(
  display: StatusDisplay,
  options: RenderStatusLineOptions
): RenderNode {
  const { folder, branch, model, tokens, cache, cost, context, rateLimits } = display;
  const { Box, Text, columns } = options;

  return (
    <Box width={columns} justifyContent="space-between">
      <Box gap={1}>
        <Text color={DISPLAY_COLOR.FOLDER}>{folder}</Text>
        {branch && <Text>{branch}</Text>}
        {model && <Text color={DISPLAY_COLOR.MODEL}>{model}</Text>}
      </Box>
      <Box gap={1}>
        <Text>{tokens}</Text>
        <Text dimColor>{cache}</Text>
        {cost && <Text>{cost}</Text>}
        <Text color={DISPLAY_COLOR.LEVEL[context.level]}>{context.text}</Text>
        {rateLimits.map(({ label, text, level }) => (
          <Text key={label}>
            {label}:<Text color={DISPLAY_COLOR.LEVEL[level]}>{text}</Text>
          </Text>
        ))}
      </Box>
    </Box>
  );
}
