import { spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import { createPrereleaseVersion } from "./createPrereleaseVersion.ts";

// The regex from semver.org
const SEMVER =
  /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-((?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*)(?:\.(?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*))*))?$/;

describe("createPrereleaseVersion", () => {
  it("joins base, branch, timestamp and sha", () => {
    expect(
      createPrereleaseVersion({
        base: "0.2.3",
        branch: "47-issue-templates",
        timestamp: "20261219T170000",
        sha: "abc1234"
      })
    ).toBe("0.2.3-47-issue-templates.20261219T170000.gabc1234");
  });

  it("prefixes the sha with g so that a numeric sha with a leading zero stays valid", () => {
    const version = createPrereleaseVersion({
      base: "0.2.3",
      branch: "main-fix",
      timestamp: "20261219T170000",
      sha: "0123456"
    });

    expect(version.endsWith(".g0123456")).toBe(true);
    expect(SEMVER.test(version)).toBe(true);
  });

  it("prefixes a branch that is only digits with b", () => {
    const version = createPrereleaseVersion({
      base: "0.2.3",
      branch: "007",
      timestamp: "20261219T170000",
      sha: "abc1234"
    });

    expect(version).toBe("0.2.3-b007.20261219T170000.gabc1234");
    expect(SEMVER.test(version)).toBe(true);
  });

  it("throws for a base that is not x.y.z", () => {
    expect(() =>
      createPrereleaseVersion({
        base: "1.0",
        branch: "b",
        timestamp: "20261219T170000",
        sha: "abc1234"
      })
    ).toThrow();
  });

  it("throws for a branch with a character that semver does not allow", () => {
    expect(() =>
      createPrereleaseVersion({
        base: "0.2.3",
        branch: "a/b",
        timestamp: "20261219T170000",
        sha: "abc1234"
      })
    ).toThrow();
  });
});

describe("create-prerelease-version command line", () => {
  const script = "tooling/release/createPrereleaseVersion.ts";

  it("prints the version", () => {
    const result = spawnSync(
      "node",
      [script, "0.2.3", "47-issue-templates", "20261219T170000", "abc1234"],
      { encoding: "utf8" }
    );

    expect(result.status).toBe(0);
    expect(result.stdout.trim()).toBe("0.2.3-47-issue-templates.20261219T170000.gabc1234");
  });

  it("prints the usage and exits with 1 when an argument is missing", () => {
    const result = spawnSync("node", [script, "0.2.3"], { encoding: "utf8" });

    expect(result.status).toBe(1);
    expect(result.stderr).toContain("Usage: createPrereleaseVersion.ts");
  });

  it("prints the error and exits with 1 for an invalid base", () => {
    const result = spawnSync("node", [script, "1.0", "b", "20261219T170000", "abc1234"], {
      encoding: "utf8"
    });

    expect(result.status).toBe(1);
    expect(result.stderr).toContain('Invalid version "1.0"');
  });
});
