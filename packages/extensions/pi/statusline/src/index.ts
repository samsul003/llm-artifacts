import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";
import { statusline } from "@llm-artifacts/statusline";
import { createHostPainter } from "./painter/index.ts";
import { buildHostRecord } from "./session/index.ts";
import { readCompactionEnabled, resolveAgentDir } from "./settings/index.ts";

/** Pi run modes, the values of `ctx.mode`. */
const PI_MODE = {
  TUI: "tui"
} as const;

/** Replaces the footer with the row that the library paints, drawn again whenever the git branch changes. */
export default function (pi: ExtensionAPI) {
  pi.on("session_start", async (_event, ctx) => {
    if (ctx.mode !== PI_MODE.TUI) return;

    const autoCompaction = readCompactionEnabled(resolveAgentDir());

    ctx.ui.setFooter((tui, theme, footer) => ({
      dispose: footer.onBranchChange(() => tui.requestRender()),
      invalidate() {},
      render: width => {
        const line = statusline(
          buildHostRecord({
            cwd: ctx.cwd,
            branch: footer.getGitBranch(),
            modelId: ctx.model?.id,
            entries: ctx.sessionManager.getBranch(),
            context: ctx.getContextUsage(),
            autoCompaction
          }),
          createHostPainter({ width, colorize: (color, text) => theme.fg(color, text) })
        );

        return [line];
      }
    }));
  });
}
