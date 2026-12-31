import type { RenderNode } from "claude-code";
import { PaintSpan } from "./PaintSpan.tsx";
import type { PaintSegmentOptions } from "./types.ts";

/** Paints a segment: a lone span stands alone, and the spans of a longer segment are nested in one `Text`, so no space comes between them. */
export function PaintSegment(props: PaintSegmentOptions): RenderNode {
  const { segment, options } = props;
  const { Text } = options;
  const { spans } = segment;

  if (spans.length === 1) {
    return <PaintSpan span={spans[0]} options={options} />;
  }

  return (
    <Text>
      {spans.map((span, index) => (
        <PaintSpan key={String(index)} span={span} options={options} />
      ))}
    </Text>
  );
}
