import type { SlashCommandInfo } from "@earendil-works/pi-coding-agent";

export type CreateSkillAliasesOptions = {
  commands: SlashCommandInfo[];
  resolvePackageName: (baseDir?: string) => string | null;
};
