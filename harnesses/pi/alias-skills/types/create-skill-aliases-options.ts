import type { SkillCommand } from "./skill-command.ts";

export type CreateSkillAliasesOptions = {
  commands: SkillCommand[];
  resolvePackageName: (baseDir?: string) => string | null;
};
