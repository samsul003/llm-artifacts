import type { StatuslineSnapshot } from "../core/index.ts";
import type { HostRecord } from "./types.ts";
import { buildContextSnapshot } from "./utils/index.ts";

/**
 * Builds the snapshot from what a harness read from its host and fills the default of every field the host left out.
 * @returns The snapshot, with `null`, an empty list or an unavailable context where the host gave nothing.
 */
export function buildSnapshot(record: HostRecord): StatuslineSnapshot {
  return {
    directory: record.directory,
    branch: record.branch ?? null,
    model: record.model ?? null,
    cost: record.cost ?? null,
    autoCompaction: record.autoCompaction ?? null,
    usages: record.usages ?? [],
    context: buildContextSnapshot(record.context),
    rateLimits: record.rateLimits ?? []
  };
}
