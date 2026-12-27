import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { listArtifactManifests } from "./listArtifactManifests.ts";

let dir: string;

beforeEach(() => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), "artifact-manifests-"));
});

afterEach(() => {
  fs.rmSync(dir, { recursive: true, force: true });
});

function write(relative: string): void {
  const file = path.join(dir, relative);

  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, "{}");
}

describe("listArtifactManifests", () => {
  it("returns the manifests that exist, in a fixed order", () => {
    write("package.json");
    write(".claude-plugin/plugin.json");

    expect(listArtifactManifests(dir)).toEqual([
      path.join(dir, ".claude-plugin/plugin.json"),
      path.join(dir, "package.json"),
    ]);
  });

  it("includes the root plugin.json", () => {
    write("plugin.json");

    expect(listArtifactManifests(dir)).toEqual([path.join(dir, "plugin.json")]);
  });

  it("returns an empty list when there is no manifest", () => {
    expect(listArtifactManifests(dir)).toEqual([]);
  });
});
