import {
  NUMERIC_ONLY_REGEX,
  PRERELEASE_BRANCH_PREFIX,
  PRERELEASE_BRANCH_REGEX,
  PRERELEASE_SHA_PREFIX,
  SEMVER_REGEX,
} from "../constants/index.ts";
import type { PrereleaseVersionParts } from "../types/index.ts";

/**
 * Builds the version of a branch prerelease.
 * @returns `<base>-<branch>.<timestamp>.g<sha>`.
 * @throws If `base` is not x.y.z or `branch` has characters other than letters, digits and `-`.
 */
export function createPrereleaseVersion({
  base,
  branch,
  timestamp,
  sha,
}: PrereleaseVersionParts): string {
  if (!SEMVER_REGEX.test(base)) {
    throw new Error(`Invalid version "${base}", expected x.y.z`);
  }

  if (!PRERELEASE_BRANCH_REGEX.test(branch)) {
    throw new Error(`Invalid branch "${branch}", expected letters, digits and -`);
  }

  const branchId = NUMERIC_ONLY_REGEX.test(branch)
    ? `${PRERELEASE_BRANCH_PREFIX}${branch}`
    : branch;

  return `${base}-${branchId}.${timestamp}.${PRERELEASE_SHA_PREFIX}${sha}`;
}

if (import.meta.main) {
  const [, , base, branch, timestamp, sha]: string[] = process.argv;

  if (!base || !branch || !timestamp || !sha) {
    console.error("Usage: create-prerelease-version.ts <base> <branch> <timestamp> <sha>");
    process.exit(1);
  }

  try {
    console.log(createPrereleaseVersion({ base, branch, timestamp, sha }));
  } catch (error) {
    console.error((error as Error).message);
    process.exit(1);
  }
}
