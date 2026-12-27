import { defineConfig } from "vite";

export default defineConfig({
  build: {
    minify: false,
    lib: { formats: ["es"] },
    rolldownOptions: { output: { codeSplitting: false, minify: true } },
  },
});
