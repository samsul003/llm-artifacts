import { FIELD_RULE } from "../constants.ts";
import type { HostField, HostProfile } from "../types.ts";

/**
 * Checks a record against the rules of its profile, for a caller that the compiler does not check.
 * @throws When a required field is missing or a field that is not allowed is given.
 */
export function assertFieldRules(
  profile: HostProfile,
  record: Partial<Record<HostField, unknown>>
): void {
  for (const [field, rule] of Object.entries(profile.rules)) {
    const given = record[field as HostField] !== undefined;

    if (rule === FIELD_RULE.REQUIRED && !given) {
      throw new Error(`${profile.name} requires ${field}`);
    }

    if (rule === FIELD_RULE.NOT_ALLOWED && given) {
      throw new Error(`${profile.name} does not allow ${field}`);
    }
  }
}
