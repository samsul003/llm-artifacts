import type { ContextUsage, SessionEntry } from "@earendil-works/pi-coding-agent";

export type BuildHostRecordOptions = {
  /** Working directory of the session. */
  cwd: string;
  /** Git branch, or null outside a repository. */
  branch: string | null;
  /** Id of the model as Pi reports it, or undefined when there is none. */
  modelId: string | undefined;
  /** The entries of the current session branch. */
  entries: SessionEntry[];
  /** The context as Pi reports it, or undefined when it reports none. */
  context: ContextUsage | undefined;
  /** Whether Pi compacts the context by itself. */
  autoCompaction: boolean;
};
