import { describe, expect, it } from "vitest";
import { FIELD_RULE } from "../constants.ts";
import type { HostProfile } from "../types.ts";
import { assertFieldRules } from "./assertFieldRules.ts";

const profile = {
  name: "test",
  rules: {
    directory: FIELD_RULE.REQUIRED,
    branch: FIELD_RULE.OPTIONAL,
    model: FIELD_RULE.NOT_ALLOWED,
    cost: FIELD_RULE.OPTIONAL,
    autoCompaction: FIELD_RULE.OPTIONAL,
    usages: FIELD_RULE.REQUIRED,
    context: FIELD_RULE.OPTIONAL,
    rateLimits: FIELD_RULE.NOT_ALLOWED
  }
} as const satisfies HostProfile;

describe("assertFieldRules", () => {
  it("accepts a record that gives every required field and no field that is not allowed", () => {
    expect(() => assertFieldRules(profile, { directory: "/", usages: [] })).not.toThrow();
  });

  it("accepts optional fields given or left out", () => {
    expect(() =>
      assertFieldRules(profile, { directory: "/", usages: [], branch: "main", cost: 1 })
    ).not.toThrow();
  });

  it("throws when a required field is missing, and names the profile and the field", () => {
    expect(() => assertFieldRules(profile, { usages: [] })).toThrow("test requires directory");
  });

  it("throws when a field that is not allowed is given", () => {
    expect(() =>
      assertFieldRules(profile, { directory: "/", usages: [], model: "claude" })
    ).toThrow("test does not allow model");
  });
});
