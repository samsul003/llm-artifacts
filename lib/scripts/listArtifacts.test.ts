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
  it("lists artifacts by folder name and harness packages by package name", () => {
    write("artifacts/helix/.claude-plugin/plugin.json");
    write(
      "harnesses/pi/alias-skills/package.json",
      JSON.stringify({ name: "@llm-artifacts/pi-alias-skills" }),
    );
    fs.mkdirSync(path.join(root, "harnesses/pi/not-a-package"), { recursive: true });

    expect(listArtifacts(root)).toEqual([
      { name: "helix", dir: "artifacts/helix" },
      { name: "pi-alias-skills", dir: "harnesses/pi/alias-skills" },
    ]);
  });

  it("returns an empty list when artifacts/ and harnesses/ are missing", () => {
    expect(listArtifacts(root)).toEqual([]);
  });

  it("works when only one of the two folders exists", () => {
    write("artifacts/helix/.claude-plugin/plugin.json");

    expect(listArtifacts(root)).toEqual([{ name: "helix", dir: "artifacts/helix" }]);
  });

  it("skips a harness folder without package.json", () => {
    fs.mkdirSync(path.join(root, "harnesses/pi/not-a-package"), { recursive: true });

    expect(listArtifacts(root)).toEqual([]);
  });

  it("sorts the result by dir", () => {
    write("artifacts/zeta/plugin.json");
    write("artifacts/alpha/plugin.json");
    write("harnesses/pi/beta/package.json", JSON.stringify({ name: "@llm-artifacts/beta" }));

    expect(listArtifacts(root).map(item => item.dir)).toEqual([
      "artifacts/alpha",
      "artifacts/zeta",
      "harnesses/pi/beta",
    ]);
  });

  it("ignores files that sit directly in artifacts/", () => {
    write("artifacts/README.md", "x");

    expect(listArtifacts(root)).toEqual([]);
  });
});
