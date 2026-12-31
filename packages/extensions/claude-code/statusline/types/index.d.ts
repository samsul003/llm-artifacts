declare module "claude-code" {
  interface PluginState {
    // The validator allows no import in this file, so this repeats `SessionTokenUsage` from lib
    "cc-statusline": {
      usages: { input: number; output: number; cacheRead: number; cacheWrite: number }[];
    };
  }
}
