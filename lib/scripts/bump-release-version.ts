#!/usr/bin/env node --experimental-strip-types
// Usage: node --experimental-strip-types bump-release-version.ts <current-version> <patch|minor|major>
import { RELEASE_TYPE, SEMVER_REGEX } from "../constants/index.ts";

export function bumpVersion(currentVersion: string, bumpTo: string): string {
  if (!SEMVER_REGEX.test(currentVersion)) {
    throw new Error(`Invalid version "${currentVersion}", expected x.y.z`);
  }

  const [major, minor, patch] = currentVersion.split(".").map(Number);

  switch (bumpTo) {
    case RELEASE_TYPE.major:
      return `${major + 1}.0.0`;
    case RELEASE_TYPE.minor:
      return `${major}.${minor + 1}.0`;
    case RELEASE_TYPE.patch:
      return `${major}.${minor}.${patch + 1}`;
    default:
      throw new Error(`Invalid bump "${bumpTo}", expected patch, minor or major`);
  }
}

if (import.meta.main) {
  const [, , currentVersion, bumpTo]: string[] = process.argv;

  if (!currentVersion || !bumpTo) {
    console.error("Usage: bump-release-version.ts <current-version> <patch|minor|major>");
    process.exit(1);
  }

  try {
    console.log(bumpVersion(currentVersion, bumpTo));
  } catch (error) {
    console.error((error as Error).message);
    process.exit(1);
  }
}
