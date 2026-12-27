import { homedir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { resolveAgentDir } from "./resolveAgentDir.ts";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("resolveAgentDir", () => {
  it("returns PI_CODING_AGENT_DIR when it is set", () => {
    vi.stubEnv("PI_CODING_AGENT_DIR", "/custom/agent");

    expect(resolveAgentDir()).toBe("/custom/agent");
  });

  it("returns ~/.pi/agent when it is not set", () => {
    vi.stubEnv("PI_CODING_AGENT_DIR", undefined);

    expect(resolveAgentDir()).toBe(join(homedir(), ".pi", "agent"));
  });
});
