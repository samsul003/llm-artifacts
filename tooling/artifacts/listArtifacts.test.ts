import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { listArtifacts } from "./listArtifacts.ts";

let root: string;

beforeEach(() => {
  root = fs.mkdtempSync(path.join(os.tmpdir(), "list-artifacts-"));
});

afterEach(() => {
  fs.rmSync(root, { recursive: true, force: true });
});

function write(relative: string, content = "{}"): void {
  const file = path.join(root, relative);

  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content);
}

describe("listArtifacts", () => {
  it("lists artifacts by folder name and extensions by package name", () => {
    write("packages/skills/helix/.claude-plugin/plugin.json");
    write(
      "packages/extensions/pi/alias-skills/package.json",
      JSON.stringify({ name: "@llm-artifacts/pi-alias-skills" })
    );
    fs.mkdirSync(path.join(root, "packages/extensions/pi/not-a-package"), { recursive: true });

    expect(listArtifacts(root)).toEqual([
      { name: "pi-alias-skills", dir: "packages/extensions/pi/alias-skills" },
      { name: "helix", dir: "packages/skills/helix" }
    ]);
  });

  it("returns an empty list when packages/skills/ and packages/extensions/ are missing", () => {
    expect(listArtifacts(root)).toEqual([]);
  });

  it("works when only one of the two folders exists", () => {
    write("packages/skills/helix/.claude-plugin/plugin.json");

    expect(listArtifacts(root)).toEqual([{ name: "helix", dir: "packages/skills/helix" }]);
  });

  it("skips an extension folder without package.json", () => {
    fs.mkdirSync(path.join(root, "packages/extensions/pi/not-a-package"), { recursive: true });

    expect(listArtifacts(root)).toEqual([]);
  });

  it("sorts the result by dir", () => {
    write("packages/skills/zeta/plugin.json");
    write("packages/skills/alpha/plugin.json");
    write(
      "packages/extensions/pi/beta/package.json",
      JSON.stringify({ name: "@llm-artifacts/beta" })
    );

    expect(listArtifacts(root).map(item => item.dir)).toEqual([
      "packages/extensions/pi/beta",
      "packages/skills/alpha",
      "packages/skills/zeta"
    ]);
  });

  it("ignores files that sit directly in packages/skills/", () => {
    write("packages/skills/README.md", "x");

    expect(listArtifacts(root)).toEqual([]);
  });
});

describe("list-artifacts command line", () => {
  it("prints the artifacts as JSON", () => {
    write("packages/skills/helix/.claude-plugin/plugin.json");

    const result = spawnSync("node", ["tooling/artifacts/listArtifacts.ts", root], {
      encoding: "utf8"
    });

    expect(result.status).toBe(0);
    expect(JSON.parse(result.stdout)).toEqual([{ name: "helix", dir: "packages/skills/helix" }]);
  });
});
