import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";
import { PI_EVENT } from "../../../../lib/pi/index.ts";
import { SKILL_COMMAND_PREFIX } from "./constants/index.ts";
import { createSkillAliases } from "./utils/createSkillAliases.ts";
import { readPackageName } from "./utils/readPackageName.ts";

/** Registers each alias from `createSkillAliases` as a command that sends the matching `/skill:<name>` message. */
export default function (pi: ExtensionAPI) {
  pi.on(PI_EVENT.SESSION_START, async () => {
    for (const { alias, skill, description } of createSkillAliases({
      commands: pi.getCommands(),
      resolvePackageName: readPackageName,
    })) {
      pi.registerCommand(alias, {
        description,
        handler: async args => {
          pi.sendUserMessage(`/${SKILL_COMMAND_PREFIX}${skill} ${args ?? ""}`.trim(), {
            expandPromptTemplates: true,
          });
        },
      });
    }
  });
}
