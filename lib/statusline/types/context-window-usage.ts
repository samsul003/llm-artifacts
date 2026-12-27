/** Tokens in use and the size of the context window. `tokens` is missing until a response reports it. */
export type ContextWindowUsage = {
  tokens?: number | null;
  contextWindow: number;
};
