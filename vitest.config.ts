import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["lib/**/*.test.ts", "tooling/**/*.test.ts", "packages/extensions/**/*.test.ts"],
    typecheck: {
      enabled: true,
      // Run tsc in build mode so project references resolve.
      build: true,
      tsconfig: "tsconfig.json",
      include: ["lib/**/*.test.ts", "tooling/**/*.test.ts", "packages/extensions/**/*.test.ts"]
    },
    coverage: {
      autoAttachSubprocess: true,
      include: ["lib/**/*.ts", "tooling/**/*.ts", "packages/extensions/**/src/**/*.{ts,tsx}"],
      exclude: [
        "**/*.test.{ts,tsx}",
        "**/index.ts",
        "**/types/**",
        "**/dist/**",
        "**/.tsbuild/**",
        "packages/extensions/claude-code/**"
      ]
    }
  }
});
