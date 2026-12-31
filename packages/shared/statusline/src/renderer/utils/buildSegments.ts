import { CONTEXT_SNAPSHOT_KIND, type Level, type StatuslineViewModel } from "../../core/index.ts";
import { CONTEXT_CASE, VIEW_FIELD } from "../constants.ts";
import type { ContextCase, FieldPlacement, FieldStyle, UISegment } from "../types.ts";
import { resolveStyle } from "./resolveStyle.ts";

/** The fields that are one text, and where to read it in the view model. */
const TEXT_OF_FIELD = {
  [VIEW_FIELD.FOLDER]: view => view.folder,
  [VIEW_FIELD.BRANCH]: view => view.branch,
  [VIEW_FIELD.MODEL]: view => view.model,
  [VIEW_FIELD.TOKENS]: view => view.tokens,
  [VIEW_FIELD.CACHE]: view => view.cache,
  [VIEW_FIELD.COST]: view => view.cost,
  [VIEW_FIELD.COMPACTION]: view => view.compaction
} satisfies Record<string, (view: StatuslineViewModel) => string | null>;

/** Finds the style the theme gives to one span of a field, for the case of the context when the field is the context. */
function findStyle(placement: FieldPlacement, span: number, contextCase?: ContextCase): FieldStyle {
  const style = placement.styles.find(
    candidate => candidate.span === span && candidate.contextCase === contextCase
  );

  if (!style) throw new Error(`The theme has no style for span ${span} of ${placement.field}`);

  return style;
}

/** One segment of one span for a text, or none when the field has no text. */
function buildTextSegments(
  text: string | null,
  placement: FieldPlacement,
  options: { level?: Level; contextCase?: ContextCase } = {}
): UISegment[] {
  if (!text) return [];

  const style = resolveStyle(findStyle(placement, 1, options.contextCase), options.level);

  return [{ spans: [{ text, style }] }];
}

/** The context is styled by its case, and by the level of its text when it is known. */
function buildContextSegments(view: StatuslineViewModel, placement: FieldPlacement): UISegment[] {
  const { context } = view;
  const known = context.kind === CONTEXT_SNAPSHOT_KIND.KNOWN;

  return buildTextSegments(context.text, placement, {
    contextCase: known ? CONTEXT_CASE.KNOWN : CONTEXT_CASE.PLAIN,
    level: known ? context.level : undefined
  });
}

/** One segment per rate limit, with the label as span 1 and the value as span 2. */
function buildRateLimitSegments(view: StatuslineViewModel, placement: FieldPlacement): UISegment[] {
  return view.rateLimits.map(({ label, value }) => ({
    spans: [
      { text: `${label}:`, style: resolveStyle(findStyle(placement, 1), undefined) },
      { text: value.text, style: resolveStyle(findStyle(placement, 2), value.level) }
    ]
  }));
}

/**
 * Makes the segments of one field of the view model, styled by the theme.
 * @returns No segment for a field with no text, one segment for a text, and one segment per rate limit.
 */
export function buildSegments(view: StatuslineViewModel, placement: FieldPlacement): UISegment[] {
  switch (placement.field) {
    case VIEW_FIELD.CONTEXT:
      return buildContextSegments(view, placement);
    case VIEW_FIELD.RATE_LIMITS:
      return buildRateLimitSegments(view, placement);
    default:
      return buildTextSegments(TEXT_OF_FIELD[placement.field](view), placement);
  }
}
