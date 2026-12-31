import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";
import { createStatusline, DEFAULT_ROW_THEME } from "@llm-artifacts/statusline";
import { paintRow } from "./footer/index.ts";
import { PI_PROFILE, readPiSession } from "./session/index.ts";
import { readCompactionEnabled, resolveAgentDir } from "./settings/index.ts";

/** Pi run modes, the values of `ctx.mode`. */
const PI_MODE = {
  TUI: "tui"
} as const;

/** Replaces the footer with the row from `paintRow`, drawn again whenever the git branch changes. */
export default function (pi: ExtensionAPI) {
  pi.on("session_start", async (_event, ctx) => {
    if (ctx.mode !== PI_MODE.TUI) return;

    const autoCompaction = readCompactionEnabled(resolveAgentDir());
    const statusline = createStatusline(PI_PROFILE, DEFAULT_ROW_THEME);

    ctx.ui.setFooter((tui, theme, footerData) => ({
      dispose: footerData.onBranchChange(() => tui.requestRender()),
      invalidate() {},
      render: width => {
        const row = statusline(
          readPiSession({
            cwd: ctx.cwd,
            branch: footerData.getGitBranch(),
            modelId: ctx.model?.id,
            entries: ctx.sessionManager.getBranch(),
            context: ctx.getContextUsage(),
            autoCompaction
          })
        );

        return [
          paintRow(row, {
            width,
            theme: DEFAULT_ROW_THEME,
            colorize: (color, text) => theme.fg(color, text)
          })
        ];
      }
    }));
  });
}
