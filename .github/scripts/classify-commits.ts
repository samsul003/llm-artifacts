#!/usr/bin/env node --experimental-strip-types
import { readFileSync } from "node:fs";

/**
 * Turns commit subjects into a release bump.
 * Reads one subject per line from stdin and prints major, minor, patch or none.
 * Only feat and fix release; refactor, test, docs, chore and untyped subjects print none.
 *
 * Usage: printf '%s\n' "<subject>" | node --experimental-strip-types classify-commits.ts
 */

const BREAKING = /^(feat|fix)(\([^)]*\))?!:|BREAKING CHANGE/;
const FEAT = /^feat(\([^)]*\))?:/;
const FIX = /^fix(\([^)]*\))?:/;

const subjects = readFileSync(0, "utf8").split("\n");

let bump = "none";

for (const subject of subjects) {
  if (BREAKING.test(subject)) {
    bump = "major";

    break;
  }

  if (FEAT.test(subject)) bump = "minor";
  else if (FIX.test(subject) && bump === "none") bump = "patch";
}

console.log(bump);
