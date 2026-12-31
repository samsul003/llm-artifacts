import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";
import { getStatusDisplay } from "@llm-artifacts/statusline-core";
import { renderFooter } from "./footer/index.ts";
import { transformSessionToFacts } from "./session/index.ts";
import { readCompactionEnabled, resolveAgentDir } from "./settings/index.ts";

/** Pi run modes, the values of `ctx.mode`. */
const PI_MODE = {
  TUI: "tui"
} as const;

/** Replaces the footer with `renderFooter`, drawn again whenever the git branch changes. */
export default function (pi: ExtensionAPI) {
  pi.on("session_start", async (_event, ctx) => {
    if (ctx.mode !== PI_MODE.TUI) return;

    const autoCompaction = readCompactionEnabled(resolveAgentDir());

    ctx.ui.setFooter((tui, theme, footerData) => ({
      dispose: footerData.onBranchChange(() => tui.requestRender()),
      invalidate() {},
      render: width => {
        const facts = transformSessionToFacts({
          cwd: ctx.cwd,
          branch: footerData.getGitBranch(),
          modelId: ctx.model?.id,
          entries: ctx.sessionManager.getBranch(),
          context: ctx.getContextUsage()
        });

        return [
          renderFooter(getStatusDisplay(facts), {
            width,
            autoCompaction,
            colorize: (color, text) => theme.fg(color, text)
          })
        ];
      }
    }));
  });
}
