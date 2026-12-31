import { deriveStats } from "./deriveStats.ts";
import { formatStats } from "./formatStats.ts";
import type { Facts, StatusDisplay } from "./types.ts";
import { createStatusPipeline } from "./utils/index.ts";

/**
 * The pipeline: derives the stats from the facts of a session, then formats them as display texts.
 */
export function getStatusDisplay(facts: Facts): StatusDisplay {
  return createStatusPipeline({ derive: deriveStats, format: formatStats })(facts);
}
