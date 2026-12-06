#!/usr/bin/env node --experimental-strip-types
import { readFileSync } from "node:fs";
import { CONVENTIONAL_COMMIT_TYPES_REGEX, RELEASE_TYPE } from "../constants/index.ts";
import type { ReleaseType } from "../types/index.ts";

/**
 * Turns commit subjects into a release bump.
 * Reads one subject per line from stdin and prints major, minor, patch or none.
 * Only feat and fix release; refactor, test, docs, chore and untyped subjects print none.
 *
 * Usage: printf '%s\n' "<subject>" | node --experimental-strip-types classify-commits.ts
 */

export function classifyCommits(subjects: string[]): ReleaseType {
  let releaseType: ReleaseType = RELEASE_TYPE.none;

  for (const subject of subjects) {
    if (CONVENTIONAL_COMMIT_TYPES_REGEX.breaking.test(subject)) return RELEASE_TYPE.major;

    if (CONVENTIONAL_COMMIT_TYPES_REGEX.feat.test(subject)) releaseType = RELEASE_TYPE.minor;
    else if (CONVENTIONAL_COMMIT_TYPES_REGEX.fix.test(subject) && releaseType === RELEASE_TYPE.none)
      releaseType = RELEASE_TYPE.patch;
  }

  return releaseType;
}

if (import.meta.main) {
  console.log(classifyCommits(readFileSync(0, "utf8").split("\n")));
}
