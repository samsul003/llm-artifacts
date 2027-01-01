import { enrichSnapshot } from "./data-model/index.ts";
import type { StatuslineSnapshot } from "./types.ts";
import { transformViewModel, type StatuslineViewModel } from "./view-model/index.ts";

/**
 * Builds the view model from a snapshot in two stages: the snapshot is enriched and then transformed into texts.
 * @returns The view model that a renderer draws.
 */
export function buildViewModel(snapshot: StatuslineSnapshot): StatuslineViewModel {
  return transformViewModel(enrichSnapshot(snapshot));
}
