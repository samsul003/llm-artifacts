import { CONTEXT_SNAPSHOT_KIND, type ContextSnapshot } from "../../core/index.ts";
import type { HostContext } from "../types.ts";

/**
 * Shapes the context a host gives into the case of the snapshot that says what is known.
 * @returns `unavailable` without a context, `unknown` while the tokens are missing, `known` otherwise.
 */
export function buildContextSnapshot(context: HostContext | undefined): ContextSnapshot {
  if (!context) return { kind: CONTEXT_SNAPSHOT_KIND.UNAVAILABLE };

  const { contextWindow, tokens } = context;

  if (tokens === undefined) return { kind: CONTEXT_SNAPSHOT_KIND.UNKNOWN, contextWindow };

  return { kind: CONTEXT_SNAPSHOT_KIND.KNOWN, contextWindow, tokens };
}
