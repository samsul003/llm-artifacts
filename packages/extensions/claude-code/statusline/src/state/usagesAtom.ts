import { atom } from "claude-code";

/** Token usage of each model request of the session, kept in `$.state` so every redraw reads the same values. */
export const usagesAtom = atom({ plugin: "cc-statusline", key: "usages" } as const, []);
