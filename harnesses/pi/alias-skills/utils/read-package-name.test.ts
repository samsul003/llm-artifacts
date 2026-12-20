import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { readPackageName } from "./read-package-name.ts";

let dir: string;

beforeEach(() => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), "read-package-name-"));
});

afterEach(() => {
  fs.rmSync(dir, { recursive: true, force: true });
});

describe("readPackageName", () => {
  it("returns the name field of package.json", () => {
    fs.writeFileSync(
      path.join(dir, "package.json"),
      JSON.stringify({ name: "@llm-artifacts/helix" }),
    );

    expect(readPackageName(dir)).toBe("@llm-artifacts/helix");
  });

  it("returns null without a folder", () => {
    expect(readPackageName(undefined)).toBeNull();
  });

  it("returns null when package.json does not exist", () => {
    expect(readPackageName(dir)).toBeNull();
  });

  it("returns null when package.json is not valid JSON", () => {
    fs.writeFileSync(path.join(dir, "package.json"), "{ not json");

    expect(readPackageName(dir)).toBeNull();
  });

  it("returns null when name is not a string", () => {
    fs.writeFileSync(path.join(dir, "package.json"), JSON.stringify({ name: 42 }));

    expect(readPackageName(dir)).toBeNull();
  });
});
