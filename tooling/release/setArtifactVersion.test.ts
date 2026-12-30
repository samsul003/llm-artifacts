import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { setArtifactVersion } from "./setArtifactVersion.ts";

let dir: string;
let file: string;

beforeEach(() => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), "artifact-version-"));
  file = path.join(dir, "plugin.json");
  fs.writeFileSync(file, JSON.stringify({ name: "helix", version: "0.1.0", strict: true }));
});

afterEach(() => {
  fs.rmSync(dir, { recursive: true, force: true });
});

describe("setArtifactVersion", () => {
  it("sets the version and keeps the other fields", () => {
    setArtifactVersion(file, "0.2.0");

    expect(JSON.parse(fs.readFileSync(file, "utf8"))).toEqual({
      name: "helix",
      version: "0.2.0",
      strict: true
    });
  });

  it("writes two-space JSON that ends with a newline", () => {
    setArtifactVersion(file, "0.2.0");

    const text = fs.readFileSync(file, "utf8");

    expect(text.endsWith("}\n")).toBe(true);
    expect(text).toContain('\n  "version": "0.2.0"');
  });

  it("throws when the file does not exist", () => {
    expect(() => setArtifactVersion(path.join(dir, "missing.json"), "1.0.0")).toThrow();
  });
});

describe("set-artifact-version command line", () => {
  it("updates the file", () => {
    const result = spawnSync("node", ["tooling/release/setArtifactVersion.ts", file, "3.0.0"], {
      encoding: "utf8"
    });

    expect(result.status).toBe(0);
    expect(JSON.parse(fs.readFileSync(file, "utf8")).version).toBe("3.0.0");
  });

  it("prints the usage and exits with 1 when the version is missing", () => {
    const result = spawnSync("node", ["tooling/release/setArtifactVersion.ts", file], {
      encoding: "utf8"
    });

    expect(result.status).toBe(1);
    expect(result.stderr).toContain("Usage: setArtifactVersion.ts");
  });
});
