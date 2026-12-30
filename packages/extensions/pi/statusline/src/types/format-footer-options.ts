import type { ContextUsage, ThemeColor } from "@earendil-works/pi-coding-agent";
import type { SessionTokenUsage } from "../../../../../../lib/statusline/index.ts";

export type FormatFooterOptions = {
  /** Columns the footer line may use. */
  width: number;
  /** Name of the working folder. */
  folder: string;
  /** Git branch, or null outside a repository. */
  branch: string | null;
  /** Model id as Pi reports it, shortened by `formatModelName`. */
  modelId?: string;
  totals: SessionTokenUsage;
  /** Estimated cost of the session. Left out of the footer when it is 0 or missing. */
  cost?: number;
  context?: ContextUsage;
  autoCompaction: boolean;
  /** Paints text in a theme color, so the footer follows the user's Pi theme. */
  colorize: (color: ThemeColor, text: string) => string;
};
