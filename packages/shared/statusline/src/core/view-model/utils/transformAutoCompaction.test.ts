import { describe, expect, it } from "vitest";
import { transformAutoCompaction } from "./transformAutoCompaction.ts";

describe("transformAutoCompaction", () => {
  it("shows play when the host compacts the context by itself", () => {
    expect(transformAutoCompaction(true)).toBe("▶");
  });

  it("shows pause when the host does not compact by itself", () => {
    expect(transformAutoCompaction(false)).toBe("⏸");
  });

  it("is null when the host has no auto-compaction", () => {
    expect(transformAutoCompaction(null)).toBeNull();
  });
});
