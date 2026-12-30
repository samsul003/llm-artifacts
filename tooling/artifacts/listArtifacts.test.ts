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

const WORKSPACES = [
  "packages/skills/*",
  "packages/extensions/*/*",
  "packages/mcp/*",
  "packages/shared/*"
];

function write(relative: string, content = "{}"): void {
  const file = path.join(root, relative);

  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content);
}

function writeRoot(workspaces: string[] = WORKSPACES): void {
  write("package.json", JSON.stringify({ name: "root", private: true, workspaces }));
}

function writePackage(dir: string, manifest: object): void {
  write(`${dir}/package.json`, JSON.stringify(manifest));
}

describe("listArtifacts", () => {
  it("lists the publishable workspace packages by package name without the scope", () => {
    writeRoot();
    writePackage("packages/skills/helix", { name: "@llm-artifacts/helix" });
    writePackage("packages/extensions/pi/alias-skills", {
      name: "@llm-artifacts/pi-alias-skills"
    });

    expect(listArtifacts(root)).toEqual([
      { name: "pi-alias-skills", dir: "packages/extensions/pi/alias-skills" },
      { name: "helix", dir: "packages/skills/helix" }
    ]);
  });

  it("skips private packages", () => {
    writeRoot();
    writePackage("packages/shared/statusline", { name: "@llm-artifacts/core", private: true });
    writePackage("packages/extensions/pi/internal", {
      name: "@llm-artifacts/internal",
      private: true
    });
    writePackage("packages/skills/helix", { name: "@llm-artifacts/helix" });

    expect(listArtifacts(root)).toEqual([{ name: "helix", dir: "packages/skills/helix" }]);
  });

  it("lists a package of a new cluster as soon as the workspaces include it", () => {
    writeRoot();
    writePackage("packages/mcp/web-search", { name: "@llm-artifacts/web-search" });

    expect(listArtifacts(root)).toEqual([{ name: "web-search", dir: "packages/mcp/web-search" }]);
  });

  it("skips a package that no workspace pattern matches", () => {
    writeRoot(["packages/skills/*"]);
    writePackage("packages/mcp/web-search", { name: "@llm-artifacts/web-search" });

    expect(listArtifacts(root)).toEqual([]);
  });

  it("returns an empty list when the root package.json is missing", () => {
    expect(listArtifacts(root)).toEqual([]);
  });

  it("returns an empty list when the root package.json has no workspaces", () => {
    write("package.json", JSON.stringify({ name: "root" }));

    expect(listArtifacts(root)).toEqual([]);
  });

  it("skips a package without a name", () => {
    writeRoot();
    writePackage("packages/mcp/unnamed", { version: "1.0.0" });

    expect(listArtifacts(root)).toEqual([]);
  });

  it("skips a workspace folder without package.json", () => {
    writeRoot();
    fs.mkdirSync(path.join(root, "packages/extensions/pi/not-a-package"), { recursive: true });

    expect(listArtifacts(root)).toEqual([]);
  });

  it("sorts the result by dir", () => {
    writeRoot();
    writePackage("packages/skills/zeta", { name: "@llm-artifacts/zeta" });
    writePackage("packages/skills/alpha", { name: "@llm-artifacts/alpha" });
    writePackage("packages/extensions/pi/beta", { name: "@llm-artifacts/beta" });

    expect(listArtifacts(root).map(item => item.dir)).toEqual([
      "packages/extensions/pi/beta",
      "packages/skills/alpha",
      "packages/skills/zeta"
    ]);
  });

  it("ignores files that sit directly in a cluster folder", () => {
    writeRoot();
    write("packages/skills/README.md", "x");

    expect(listArtifacts(root)).toEqual([]);
  });
});

describe("list-artifacts command line", () => {
  it("prints the artifacts as JSON", () => {
    writeRoot();
    writePackage("packages/skills/helix", { name: "@llm-artifacts/helix" });

    const result = spawnSync("node", ["tooling/artifacts/listArtifacts.ts", root], {
      encoding: "utf8"
    });

    expect(result.status).toBe(0);
    expect(JSON.parse(result.stdout)).toEqual([{ name: "helix", dir: "packages/skills/helix" }]);
  });
});
