/** What a host reports about the context usage. */
export const CONTEXT_SNAPSHOT_KIND = {
  /** The host reports no context at all. */
  UNAVAILABLE: "unavailable",
  /** The window is known and no tokens are reported yet. */
  UNKNOWN: "unknown",
  /** The window and the tokens are both reported. */
  KNOWN: "known"
} as const;
