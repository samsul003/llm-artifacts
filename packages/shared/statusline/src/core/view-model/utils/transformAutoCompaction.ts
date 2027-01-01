import { COMPACTION_ICON } from "../constants.ts";

/**
 * Turns the auto-compaction state of a host into an icon.
 * @returns `▶` when the host compacts the context by itself, `⏸` when it does not, or null when the host has none.
 */
export function transformAutoCompaction(autoCompaction: boolean | null): string | null {
  if (autoCompaction === null) return null;

  return autoCompaction ? COMPACTION_ICON.AUTO : COMPACTION_ICON.MANUAL;
}
