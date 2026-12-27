import { defineConfig, mergeConfig } from "vite";
import baseConfig from "../../vite.config.ts";

export default mergeConfig(
  baseConfig,
  defineConfig({
    oxc: { jsx: { runtime: "classic", pragma: "h" } },
    build: {
      lib: { entry: "src/register.tsx", fileName: () => "register.js" },
      rolldownOptions: {
        external: [/^claude-code(\/|$)/],
        output: { minify: { mangle: false } },
      },
    },
  }),
);
