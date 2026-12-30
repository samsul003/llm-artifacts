import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: [
      "tooling/**/*.test.ts",
      "packages/shared/**/*.test.ts",
      "packages/extensions/**/*.test.ts"
    ],
    typecheck: {
      enabled: true,
      // Run tsc in build mode so project references resolve.
      build: true,
      tsconfig: "tsconfig.json",
      include: [
        "tooling/**/*.test.ts",
        "packages/shared/**/*.test.ts",
        "packages/extensions/**/*.test.ts"
      ]
    },
    coverage: {
      autoAttachSubprocess: true,
      include: [
        "tooling/**/*.ts",
        "packages/shared/**/src/**/*.ts",
        "packages/extensions/**/src/**/*.{ts,tsx}"
      ],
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
