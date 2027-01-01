import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";
import { describe, expect, it, vi } from "vitest";
import extension from "./index.ts";

vi.mock("./settings/index.ts", () => ({
  readCompactionEnabled: () => true,
  resolveAgentDir: () => "/agent"
}));

type FooterFactory = (
  tui: { requestRender: () => void },
  theme: { fg: (color: string, text: string) => string },
  footerData: {
    getGitBranch: () => string | null;
    onBranchChange: (callback: () => void) => () => void;
  }
) => { render: (width: number) => string[]; dispose: () => void };

const ASSISTANT_ENTRY = {
  type: "message",
  message: {
    role: "assistant",
    usage: {
      input: 57_100,
      output: 45_000,
      cacheRead: 2_100_000,
      cacheWrite: 0,
      cost: { total: 0 }
    }
  }
};

/** The handler of a session that never started. */
async function ignoreSession(_event: unknown, _ctx: unknown): Promise<void> {}

/** Starts the extension in a fake Pi session and returns the footer it sets, if any. */
async function startSession(mode: string): Promise<ReturnType<FooterFactory> | undefined> {
  let handler = ignoreSession;
  let footer: ReturnType<FooterFactory> | undefined;
  const pi = {
    on(_event: string, callback: typeof handler) {
      handler = callback;
    }
  } as unknown as ExtensionAPI;
  const ctx = {
    mode,
    cwd: "/Users/me/llm-artifacts",
    model: { id: "unsloth/Qwen3.5-35B-A3B-GGUF:Q4_K_M" },
    sessionManager: { getBranch: () => [ASSISTANT_ENTRY] },
    getContextUsage: () => ({ tokens: 43_000, contextWindow: 81_920, percent: 52.5 }),
    ui: {
      setFooter(factory: FooterFactory) {
        footer = factory(
          { requestRender() {} },
          { fg: (_color, text) => text },
          { getGitBranch: () => "main", onBranchChange: () => () => {} }
        );
      }
    }
  };

  extension(pi);
  await handler({}, ctx);

  return footer;
}

// Removes the 256-color codes that the footer writes itself
function stripColors(text: string): string {
  return text.replace(/\x1b\[[0-9;]*m/g, "");
}

describe("pi statusline extension", () => {
  it("sets a footer with the folder, branch and model, and the session stats", async () => {
    const footer = await startSession("tui");
    const [line] = footer?.render(100) ?? [];

    expect(line).toBeDefined();
    expect(stripColors(line as string)).toHaveLength(100);
    expect(stripColors(line as string).startsWith("llm-artifacts main Qwen3.5-35B-A3B")).toBe(true);
    expect(
      stripColors(line as string).endsWith("↑57.1k ↓45.0k ♻2.1M ✔97.4% 43k/82k ◑52.5% ▶")
    ).toBe(true);
  });

  it("sets no footer outside the terminal UI", async () => {
    expect(await startSession("print")).toBeUndefined();
  });
});
