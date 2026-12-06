/** Regexes for the Conventional Commits types that trigger a release. */
export const CONVENTIONAL_COMMIT_TYPES_REGEX = {
  breaking: /^(feat|fix)(\([^)]*\))?!:|BREAKING CHANGE/,
  feat: /^feat(\([^)]*\))?:/,
  fix: /^fix(\([^)]*\))?:/,
};
