import type { StatuslineSnapshot } from "../types.ts";
import type { StatuslineDataModel } from "./types.ts";
import {
  enrichCacheHitPercent,
  enrichContext,
  enrichFolderName,
  enrichModelName,
  enrichRateLimit,
  enrichTokenTotals
} from "./utils/index.ts";

/**
 * Stage 1 of the pipeline: computes every value that the display needs from the snapshot.
 * @returns The data model, which holds the snapshot itself and adds only what it computes.
 */
export function enrichSnapshot(snapshot: StatuslineSnapshot): StatuslineDataModel {
  const { directory, model, usages, context, rateLimits } = snapshot;
  const totals = enrichTokenTotals(usages);

  return {
    snapshot,
    totals,
    folder: enrichFolderName(directory),
    modelName: enrichModelName(model),
    cacheHitPercent: enrichCacheHitPercent(totals),
    context: enrichContext(context),
    rateLimitLevels: rateLimits.map(limit => enrichRateLimit(limit))
  };
}
