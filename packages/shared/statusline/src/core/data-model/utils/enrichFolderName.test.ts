import { describe, expect, it } from "vitest";
import { enrichFolderName } from "./enrichFolderName.ts";

describe("enrichFolderName", () => {
  it("returns the last part of the path", () => {
    expect(enrichFolderName("/Users/me/projects/llm-artifacts")).toBe("llm-artifacts");
  });

  it("ignores a trailing slash", () => {
    expect(enrichFolderName("/Users/me/projects/llm-artifacts/")).toBe("llm-artifacts");
  });

  it("handles a Windows path", () => {
    expect(enrichFolderName("C:\\Users\\me\\llm-artifacts")).toBe("llm-artifacts");
  });

  it("returns an empty string for the root", () => {
    expect(enrichFolderName("/")).toBe("");
  });
});
