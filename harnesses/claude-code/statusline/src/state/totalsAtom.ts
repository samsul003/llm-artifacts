import { atom } from "claude-code";
import { DEFAULT_SESSION_TOKEN_USAGE } from "../../../../../lib/statusline/index.ts";

/** Token totals of the session, kept in `$.state` so every redraw reads the same values. */
export const totalsAtom = atom(
  { plugin: "claude-code-statusline", key: "totals" } as const,
  DEFAULT_SESSION_TOKEN_USAGE,
);
