import {
  PACKAGE_ORIGIN,
  PACKAGE_SCOPE_REGEX,
  SKILL_COMMAND_PREFIX,
  SKILL_SOURCE,
} from "../constants/index.ts";
import type { Alias, CreateSkillAliasesOptions } from "../types/index.ts";

/**
 * Builds a `<package>:<skill>` alias for each skill that comes from an installed package.
 * The package name has no scope. An alias that is already a command is skipped.
 * @returns `{ alias, skill, description }` for each alias.
 */
export function createSkillAliases({
  commands,
  resolvePackageName,
}: CreateSkillAliasesOptions): Alias[] {
  const existingCommandNames = new Set(commands.map((command) => command.name));
  const aliases: Alias[] = [];

  for (const command of commands) {
    const { name, source, sourceInfo, description } = command;

    if (source !== SKILL_SOURCE || !name.startsWith(SKILL_COMMAND_PREFIX)) continue;

    if (sourceInfo.origin !== PACKAGE_ORIGIN) continue;

    const packageName = resolvePackageName(sourceInfo.baseDir);

    if (!packageName) continue;

    const skill = name.slice(SKILL_COMMAND_PREFIX.length);
    const alias = `${packageName.replace(PACKAGE_SCOPE_REGEX, "")}:${skill}`;

    if (existingCommandNames.has(alias)) continue;

    existingCommandNames.add(alias);

    aliases.push({ alias, skill, description });
  }

  return aliases;
}
