import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";
import { getFolderName } from "@llm-artifacts/statusline-core";
import { PI_MODE } from "./constants/index.ts";
import { formatFooter } from "./utils/formatFooter.ts";
import { getSessionCost } from "./utils/getSessionCost.ts";
import { getSessionTokenUsage } from "./utils/getSessionTokenUsage.ts";
import { readCompactionEnabled } from "./utils/readCompactionEnabled.ts";
import { resolveAgentDir } from "./utils/resolveAgentDir.ts";

/** Replaces the footer with `formatFooter`, drawn again whenever the git branch changes. */
export default function (pi: ExtensionAPI) {
  pi.on("session_start", async (_event, ctx) => {
    if (ctx.mode !== PI_MODE.TUI) return;

    const autoCompaction = readCompactionEnabled(resolveAgentDir());

    ctx.ui.setFooter((tui, theme, footerData) => ({
      dispose: footerData.onBranchChange(() => tui.requestRender()),
      invalidate() {},
      render: width => [
        formatFooter({
          width,
          folder: getFolderName(ctx.cwd),
          branch: footerData.getGitBranch(),
          modelId: ctx.model?.id,
          totals: getSessionTokenUsage(ctx.sessionManager.getBranch()),
          cost: getSessionCost(ctx.sessionManager.getBranch()),
          context: ctx.getContextUsage(),
          autoCompaction,
          colorize: (color, text) => theme.fg(color, text)
        })
      ]
    }));
  });
}
