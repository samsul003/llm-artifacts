/** Tokens a session has used so far, by kind. */
export type SessionTokenUsage = {
  input: number;
  output: number;
  cacheRead: number;
  cacheWrite: number;
};
