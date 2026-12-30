/**
 * Takes the last part of a folder path, so a plugin needs no `node:path`.
 * @returns For example `llm-artifacts` for `/Users/me/projects/llm-artifacts/`, or an empty string for `/`.
 */
export function getFolderName(path: string): string {
  return path.split(/[\\/]/).filter(Boolean).at(-1) ?? "";
}
