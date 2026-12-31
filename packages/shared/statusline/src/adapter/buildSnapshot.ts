import type { StatuslineSnapshot } from "../core/index.ts";
import type { HostProfile, HostRecord, HostValues } from "./types.ts";
import { assertFieldRules, buildContextSnapshot } from "./utils/index.ts";

/**
 * Builds the snapshot from what a harness read from its host: checks the record against the profile and fills the default of every field the host left out.
 * @returns The snapshot, with `null`, an empty list or an unavailable context where the host gave nothing.
 * @throws When the record breaks the rules of the profile.
 */
export function buildSnapshot<Profile extends HostProfile>(
  profile: Profile,
  record: HostRecord<Profile>
): StatuslineSnapshot {
  // The type of the record depends on the profile, so inside the builder it is read as every field being optional
  const values: Partial<HostValues> = record;

  assertFieldRules(profile, values);

  return {
    directory: values.directory ?? "",
    branch: values.branch ?? null,
    model: values.model ?? null,
    cost: values.cost ?? null,
    autoCompaction: values.autoCompaction ?? null,
    usages: values.usages ?? [],
    context: buildContextSnapshot(values.context),
    rateLimits: values.rateLimits ?? []
  };
}
