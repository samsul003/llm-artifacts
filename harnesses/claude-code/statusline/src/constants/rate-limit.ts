/** Rate-limit windows the status line shows, by the kind the engine reports. Only a subscription has them. */
export const RATE_LIMIT_LABEL: Record<string, string> = {
  five_hour: "5h",
  seven_day: "7d",
};

/** Share of a rate limit, in percent, from which its value counts as high. */
export const RATE_LIMIT_WARNING_PERCENT = 75;

/** Text colors of a rate limit. */
export const RATE_LIMIT_COLOR = {
  LABEL: "#d7afff",
  NORMAL: "#87d787",
  WARNING: "#ff8700",
} as const;
