#!/usr/bin/env node --experimental-strip-types
// Usage: node --experimental-strip-types bump-release-version.ts <current-version> <patch|minor|major>
const [, , currentVersion, bumpTo]: string[] = process.argv;

if (!currentVersion || !bumpTo) {
  console.error("Usage: bump-release-version.ts <current-version> <patch|minor|major>");
  process.exit(1);
}

const [major, minor, patch] = currentVersion.split(".").map(Number);

switch (bumpTo) {
  case "major":
    console.log(`${major + 1}.0.0`);
    break;
  case "minor":
    console.log(`${major}.${minor + 1}.0`);
    break;
  default:
    console.log(`${major}.${minor}.${patch + 1}`);
}
