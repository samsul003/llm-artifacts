import type { CreateStatusPipelineOptions, Facts, StatusDisplay } from "../types.ts";

/**
 * Builds the function that runs the derive stage, then the format stage, on the facts of a session.
 */
export function createStatusPipeline({
  derive,
  format
}: CreateStatusPipelineOptions): (facts: Facts) => StatusDisplay {
  return function runStatusPipeline(facts) {
    return format(derive(facts));
  };
}
