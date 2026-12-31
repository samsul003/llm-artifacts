import { FIELD_RULE, type HostProfile } from "@llm-artifacts/statusline";

/** The host profile of Claude Code: which snapshot fields Claude Code gives. */
export const CLAUDE_CODE_PROFILE = {
  name: "claude-code",
  rules: {
    directory: FIELD_RULE.REQUIRED,
    branch: FIELD_RULE.NOT_ALLOWED,
    model: FIELD_RULE.REQUIRED,
    usages: FIELD_RULE.REQUIRED,
    cost: FIELD_RULE.OPTIONAL,
    context: FIELD_RULE.REQUIRED,
    rateLimits: FIELD_RULE.REQUIRED,
    autoCompaction: FIELD_RULE.NOT_ALLOWED
  }
} as const satisfies HostProfile;

/** Rate-limit windows the status line shows, by the kind the engine reports. Only a subscription has them. */
export const RATE_LIMIT_LABEL: Record<string, string> = {
  five_hour: "5h",
  seven_day: "7d"
};
