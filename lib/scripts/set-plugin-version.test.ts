import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { setPluginVersion } from "../index.ts";

let dir: string;
let file: string;

beforeEach(() => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), "plugin-version-"));
  file = path.join(dir, "plugin.json");
  fs.writeFileSync(file, JSON.stringify({ name: "helix", version: "0.1.0", strict: true }));
});

afterEach(() => {
  fs.rmSync(dir, { recursive: true, force: true });
});

describe("setPluginVersion", () => {
  it("sets the version and keeps the other fields", () => {
    setPluginVersion(file, "0.2.0");

    expect(JSON.parse(fs.readFileSync(file, "utf8"))).toEqual({
      name: "helix",
      version: "0.2.0",
      strict: true,
    });
  });

  it("writes two-space JSON that ends with a newline", () => {
    setPluginVersion(file, "0.2.0");

    const text = fs.readFileSync(file, "utf8");

    expect(text.endsWith("}\n")).toBe(true);
    expect(text).toContain('\n  "version": "0.2.0"');
  });

  it("throws when the file does not exist", () => {
    expect(() => setPluginVersion(path.join(dir, "missing.json"), "1.0.0")).toThrow();
  });
});

describe("set-plugin-version command line", () => {
  it("updates the file", () => {
    const result = spawnSync(
      "node",
      ["--experimental-strip-types", "lib/scripts/set-plugin-version.ts", file, "3.0.0"],
      { encoding: "utf8" },
    );

    expect(result.status).toBe(0);
    expect(JSON.parse(fs.readFileSync(file, "utf8")).version).toBe("3.0.0");
  });
});
