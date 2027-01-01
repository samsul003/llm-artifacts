import type { RateLimit, TokenUsage } from "../core/index.ts";
import type { FIELD_RULE } from "./constants.ts";

/** Whether a host gives a field: required, optional or not allowed. */
export type FieldRule = (typeof FIELD_RULE)[keyof typeof FIELD_RULE];

/** The context as a host gives it. `tokens` is missing until a response reports it. */
export type HostContext = {
  contextWindow: number;
  tokens?: number;
};

/** The value of every field a host can give, before a profile says whether the host gives it. */
export type HostValues = {
  directory: string;
  branch: string;
  model: string;
  cost: number;
  autoCompaction: boolean;
  usages: TokenUsage[];
  context: HostContext;
  rateLimits: RateLimit[];
};

/** A field of the snapshot that a host can give. */
export type HostField = keyof HostValues;

/** One rule per field, in a table keyed by field. The directory is always required, because a snapshot always has one. */
export type HostRules = Record<HostField, FieldRule> & {
  directory: typeof FIELD_RULE.REQUIRED;
};

/** The host type: which fields a host gives. */
export type HostProfile = {
  name: string;
  rules: HostRules;
};

/** The fields of a profile that have a given rule. */
type FieldsWithRule<Profile extends HostProfile, Rule extends FieldRule> = {
  [Field in HostField]: Profile["rules"][Field] extends Rule ? Field : never;
}[HostField];

/** What a harness reads from its host, before a profile narrows it: only the directory is always set. */
export type HostRecord = Pick<HostValues, "directory"> & Partial<Omit<HostValues, "directory">>;

/**
 * The record of one host, derived from its profile: it must give the required fields, may give the optional ones and cannot give a field that is not allowed. Every `ProfileRecord` is a `HostRecord`.
 */
export type ProfileRecord<Profile extends HostProfile> = {
  [Field in FieldsWithRule<Profile, typeof FIELD_RULE.REQUIRED>]: HostValues[Field];
} & {
  [Field in FieldsWithRule<Profile, typeof FIELD_RULE.OPTIONAL>]?: HostValues[Field];
};
