/** A branch name that can be one identifier of a prerelease version: letters, digits and `-`. */
export const PRERELEASE_BRANCH_REGEX = /^[0-9A-Za-z-]+$/;

/** A string of digits only. A numeric identifier cannot have a leading zero. */
export const NUMERIC_ONLY_REGEX = /^\d+$/;

/** Prefix that keeps an all-digit branch name from being a numeric identifier. */
export const PRERELEASE_BRANCH_PREFIX = "b";

/** Prefix that keeps an all-digit sha with a leading zero a valid identifier. */
export const PRERELEASE_SHA_PREFIX = "g";
