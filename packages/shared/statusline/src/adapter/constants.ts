/** What a host profile says about one snapshot field for its host. */
export const FIELD_RULE = {
  /** The host always gives the field, so the harness must pass it. */
  REQUIRED: "required",
  /** The host may lack the field, so the harness may leave it out. */
  OPTIONAL: "optional",
  /** The host never gives the field, so the harness must not pass it. */
  NOT_ALLOWED: "notAllowed"
} as const;
