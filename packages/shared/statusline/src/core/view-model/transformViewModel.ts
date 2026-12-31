import type { StatuslineDataModel } from "../data-model/index.ts";
import type { StatuslineViewModel } from "./types.ts";
import {
  transformAutoCompaction,
  transformCacheUsage,
  transformContextUsage,
  transformCost,
  transformRateLimit,
  transformTokenUsage
} from "./utils/index.ts";

/**
 * Stage 2 of the pipeline: turns the data model into the texts a renderer draws.
 * @returns The view model, with one field per stat and no color.
 */
export function transformViewModel(dataModel: StatuslineDataModel): StatuslineViewModel {
  const { snapshot, totals, folder, modelName, cacheHitPercent, context, rateLimitLevels } =
    dataModel;

  return {
    folder,
    branch: snapshot.branch,
    model: modelName,
    tokens: transformTokenUsage(totals),
    cache: transformCacheUsage(totals, cacheHitPercent),
    cost: transformCost(snapshot.cost),
    compaction: transformAutoCompaction(snapshot.autoCompaction),
    context: transformContextUsage(snapshot.context, context),
    rateLimits: rateLimitLevels.map(rateLimitLevel => transformRateLimit(rateLimitLevel))
  };
}
