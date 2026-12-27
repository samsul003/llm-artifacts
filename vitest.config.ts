import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["lib/**/*.test.ts", "harnesses/**/*.test.ts"],
    coverage: {
      include: ["lib/**/*.ts", "harnesses/**/src/**/*.{ts,tsx}"],
      exclude: [
        "**/*.test.{ts,tsx}",
        "**/index.ts",
        "**/types/**",
        "**/dist/**",
        "harnesses/claude-code/**",
      ],
    },
  },
});
