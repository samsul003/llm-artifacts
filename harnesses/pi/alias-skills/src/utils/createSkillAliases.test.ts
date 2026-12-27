import type { SlashCommandInfo, SourceInfo } from "@earendil-works/pi-coding-agent";
import { describe, expect, it } from "vitest";
import { createSkillAliases } from "./createSkillAliases.ts";

function sourceInfo(path: string, origin: SourceInfo["origin"], baseDir?: string): SourceInfo {
  return { path, source: "test", scope: "user", origin, baseDir };
}

function skill(name: string, origin: SourceInfo["origin"], baseDir?: string): SlashCommandInfo {
  return {
    name: `skill:${name}`,
    description: `${name} description`,
    source: "skill",
    sourceInfo: sourceInfo(`/x/${name}/SKILL.md`, origin, baseDir),
  };
}

const names: Record<string, string> = { "/pkg/helix": "@llm-artifacts/helix" };
const resolvePackageName = (baseDir?: string): string | null =>
  baseDir ? (names[baseDir] ?? null) : null;

describe("createSkillAliases", () => {
  it("names the alias after the package without its scope", () => {
    expect(
      createSkillAliases({
        commands: [skill("review-code", "package", "/pkg/helix")],
        resolvePackageName,
      }),
    ).toEqual([
      { alias: "helix:review-code", skill: "review-code", description: "review-code description" },
    ]);
  });

  it("skips skills that do not come from a package", () => {
    expect(
      createSkillAliases({ commands: [skill("mine", "top-level")], resolvePackageName }),
    ).toEqual([]);
  });

  it("skips a package whose name cannot be read", () => {
    expect(
      createSkillAliases({
        commands: [skill("a", "package", "/pkg/unknown")],
        resolvePackageName,
      }),
    ).toEqual([]);
  });

  it("skips an alias that is already a command", () => {
    const commands: SlashCommandInfo[] = [
      skill("review-code", "package", "/pkg/helix"),
      {
        name: "helix:review-code",
        source: "extension",
        sourceInfo: sourceInfo("/x", "top-level"),
      },
    ];

    expect(createSkillAliases({ commands, resolvePackageName })).toEqual([]);
  });

  it("ignores commands that are not skills", () => {
    const commands: SlashCommandInfo[] = [
      {
        name: "mcp",
        source: "extension",
        sourceInfo: sourceInfo("/x", "package", "/pkg/helix"),
      },
    ];

    expect(createSkillAliases({ commands, resolvePackageName })).toEqual([]);
  });
});
