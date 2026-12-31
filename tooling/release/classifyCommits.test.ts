import { spawnSync } from "node:child_process";
import type { SpawnSyncReturns } from "node:child_process";
import { describe, expect, it } from "vitest";
import { RELEASE_TYPE } from "./constants/index.ts";
import type { ReleaseType } from "./types/index.ts";
import { classifyCommits } from "./classifyCommits.ts";

describe("classifyCommits", () => {
  it.each<[string[], ReleaseType]>([
    [["fix: a bug"], RELEASE_TYPE.patch],
    [["feat: a feature"], RELEASE_TYPE.minor],
    [["feat!: a break"], RELEASE_TYPE.major],
    [["fix!: a break"], RELEASE_TYPE.major],
    [["feat(helix)!: a scoped break"], RELEASE_TYPE.major],
    [["fix: a bug\nBREAKING CHANGE: api"], RELEASE_TYPE.major],
    [["refactor: x"], RELEASE_TYPE.none],
    [["test: x"], RELEASE_TYPE.none],
    [["docs: x"], RELEASE_TYPE.none],
    [["chore: x"], RELEASE_TYPE.none],
    [["chore(release): publish updated artifacts"], RELEASE_TYPE.none],
    [["no type at all"], RELEASE_TYPE.none],
    [["fixup something"], RELEASE_TYPE.none],
    [[], RELEASE_TYPE.none],
    [[""], RELEASE_TYPE.none]
  ])("%j gives %s", (subjects, expected) => {
    expect(classifyCommits(subjects)).toBe(expected);
  });

  it("reads scoped types such as fix(helix:review-code)", () => {
    expect(classifyCommits(["fix(helix:review-code): wording"])).toBe(RELEASE_TYPE.patch);
    expect(classifyCommits(["feat(ci): job"])).toBe(RELEASE_TYPE.minor);
  });

  it("lets the highest release type win in any order", () => {
    expect(classifyCommits(["fix: a", "feat: b"])).toBe(RELEASE_TYPE.minor);
    expect(classifyCommits(["feat: b", "fix: a"])).toBe(RELEASE_TYPE.minor);
    expect(classifyCommits(["fix: a", "feat: b", "fix!: c"])).toBe(RELEASE_TYPE.major);
    expect(classifyCommits(["chore: a", "fix: b", "docs: c"])).toBe(RELEASE_TYPE.patch);
  });
});

// The command-line tests keep plain strings on purpose: they pin the exact text the
// workflow shell reads, so a changed constant value would fail them.
describe("classify-commits command line", () => {
  function run(input: string): SpawnSyncReturns<string> {
    return spawnSync("node", ["tooling/release/classifyCommits.ts"], {
      input,
      encoding: "utf8"
    });
  }

  it("reads subjects from stdin and prints the bump", () => {
    const result = run("fix: a\nfeat: b\n");

    expect(result.status).toBe(0);
    expect(result.stdout).toBe("minor\n");
  });

  it("prints none for empty input", () => {
    expect(run("").stdout).toBe("none\n");
  });
});
