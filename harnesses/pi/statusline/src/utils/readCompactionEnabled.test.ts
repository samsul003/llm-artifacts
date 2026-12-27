import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { readCompactionEnabled } from "./readCompactionEnabled.ts";

let dir: string;

beforeEach(() => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), "read-compaction-enabled-"));
});

afterEach(() => {
  fs.rmSync(dir, { recursive: true, force: true });
});

describe("readCompactionEnabled", () => {
  it("returns false when compaction.enabled is false", () => {
    fs.writeFileSync(
      path.join(dir, "settings.json"),
      JSON.stringify({ compaction: { enabled: false } }),
    );

    expect(readCompactionEnabled(dir)).toBe(false);
  });

  it("returns true when the key is missing", () => {
    fs.writeFileSync(path.join(dir, "settings.json"), JSON.stringify({}));

    expect(readCompactionEnabled(dir)).toBe(true);
  });

  it("returns true when the file is missing", () => {
    expect(readCompactionEnabled(dir)).toBe(true);
  });
});
