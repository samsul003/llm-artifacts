import { FIELD_RULE, type HostProfile } from "@llm-artifacts/statusline";

/** The host profile of Pi: which snapshot fields Pi gives. */
export const PI_PROFILE = {
  name: "pi",
  rules: {
    directory: FIELD_RULE.REQUIRED,
    branch: FIELD_RULE.OPTIONAL,
    model: FIELD_RULE.OPTIONAL,
    usages: FIELD_RULE.REQUIRED,
    cost: FIELD_RULE.OPTIONAL,
    context: FIELD_RULE.OPTIONAL,
    rateLimits: FIELD_RULE.NOT_ALLOWED,
    autoCompaction: FIELD_RULE.REQUIRED
  }
} as const satisfies HostProfile;

/** Who wrote a Pi session message. */
export const MESSAGE_ROLE = {
  ASSISTANT: "assistant",
  USER: "user"
} as const;

/** Types of a Pi session entry. */
export const SESSION_ENTRY_TYPE = {
  MESSAGE: "message"
} as const;
