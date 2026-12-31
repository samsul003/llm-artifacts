import { execFileSync, spawnSync } from "node:child_process";
import type { SpawnSyncReturns } from "node:child_process";
import { describe, expect, it } from "vitest";
import { RELEASE_TYPE } from "./constants/index.ts";
import type { ReleaseType } from "./types/index.ts";
import { bumpVersion } from "./bumpVersion.ts";

describe("bumpVersion", () => {
  it.each<[string, ReleaseType, string]>([
    ["0.1.2", RELEASE_TYPE.patch, "0.1.3"],
    ["0.1.2", RELEASE_TYPE.minor, "0.2.0"],
    ["0.1.2", RELEASE_TYPE.major, "1.0.0"],
    ["0.1.9", RELEASE_TYPE.patch, "0.1.10"],
    ["0.9.9", RELEASE_TYPE.minor, "0.10.0"],
    ["9.9.9", RELEASE_TYPE.major, "10.0.0"]
  ])("%s with %s gives %s", (current, releaseType, expected) => {
    expect(bumpVersion(current, releaseType)).toBe(expected);
  });

  it.each(["mnior", RELEASE_TYPE.none, ""])("rejects unknown release type %j", releaseType => {
    expect(() => bumpVersion("0.1.0", releaseType)).toThrow(/Invalid bump/);
  });

  it.each(["abc", "1.2", "0.1.0-rc.1", "1.2.3.4", ""])("rejects version %j", version => {
    expect(() => bumpVersion(version, RELEASE_TYPE.patch)).toThrow(/Invalid version/);
  });
});

// The command-line tests keep plain strings on purpose: they pin the exact arguments and
// output the workflow shell uses, so a changed constant value would fail them.
describe("bump-release-version command line", () => {
  function run(...args: string[]): SpawnSyncReturns<string> {
    return spawnSync("node", ["tooling/release/bumpVersion.ts", ...args], {
      encoding: "utf8"
    });
  }

  it("prints the next version", () => {
    const out = execFileSync("node", ["tooling/release/bumpVersion.ts", "0.1.2", "minor"], {
      encoding: "utf8"
    });

    expect(out).toBe("0.2.0\n");
  });

  it("prints usage and exits 1 without arguments", () => {
    const result = run();

    expect(result.status).toBe(1);
    expect(result.stderr).toContain("Usage:");
  });

  it("prints the error and exits 1 for an unknown bump", () => {
    const result = run("0.1.0", "mnior");

    expect(result.status).toBe(1);
    expect(result.stderr).toContain("Invalid bump");
  });
});
