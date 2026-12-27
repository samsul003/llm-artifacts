import { defineConfig, mergeConfig } from "vite";
import baseConfig from "../../vite.config.ts";

export default mergeConfig(
  baseConfig,
  defineConfig({
    ssr: { noExternal: true },
    build: {
      ssr: true,
      lib: { entry: "src/index.ts", fileName: () => "index.js" },
      rolldownOptions: { external: [/^@earendil-works\//] },
    },
  }),
);
