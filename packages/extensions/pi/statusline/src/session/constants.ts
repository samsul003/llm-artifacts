/** Who wrote a Pi session message. */
export const MESSAGE_ROLE = {
  ASSISTANT: "assistant",
  USER: "user"
} as const;

/** Types of a Pi session entry. */
export const SESSION_ENTRY_TYPE = {
  MESSAGE: "message"
} as const;
