import { RELEASE_TYPE, SEMVER_REGEX } from "../constants/index.ts";

/**
 * Raises an x.y.z version by one `major`, `minor` or `patch` step, with the lower parts reset to 0.
 * @returns The new version.
 * @throws If `currentVersion` is not x.y.z or the bump is unknown.
 */
export function bumpVersion(currentVersion: string, bumpVersionTo: string): string {
  if (!SEMVER_REGEX.test(currentVersion)) {
    throw new Error(`Invalid version "${currentVersion}", expected x.y.z`);
  }

  const [major = 0, minor = 0, patch = 0] = currentVersion.split(".").map(Number);

  switch (bumpVersionTo) {
    case RELEASE_TYPE.major:
      return `${major + 1}.0.0`;
    case RELEASE_TYPE.minor:
      return `${major}.${minor + 1}.0`;
    case RELEASE_TYPE.patch:
      return `${major}.${minor}.${patch + 1}`;
    default:
      throw new Error(`Invalid bump "${bumpVersionTo}", expected patch, minor or major`);
  }
}

if (import.meta.main) {
  const [, , currentVersion, bumpVersionTo]: string[] = process.argv;

  if (!currentVersion || !bumpVersionTo) {
    console.error("Usage: bumpVersion.ts <current-version> <patch|minor|major>");
    process.exit(1);
  }

  try {
    console.log(bumpVersion(currentVersion, bumpVersionTo));
  } catch (error) {
    console.error((error as Error).message);
    process.exit(1);
  }
}
