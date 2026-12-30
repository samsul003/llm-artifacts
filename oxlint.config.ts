import type { OxlintConfig } from "oxlint";

/** `from` is how a file in that folder reaches `lib/index.ts`: `../index.ts` from `lib/<folder>/`. */
const forbiddenLibIndex = (from: string) => ({
  name: from,
  message: "Code in lib imports the file it needs, not lib/index.ts"
});

const forbiddenImports = (group: string, message: string) => ({ group: [group], message });

const FORBIDDEN_EXTENSION_IMPORTS = forbiddenImports(
  "**/extensions/**",
  "lib must not import extensions"
);

const FORBIDDEN_PACKAGE_IMPORTS = forbiddenImports(
  "**/packages/**",
  "tooling must not import packages"
);

// `../*.ts` are the job's own files one level above `constants/` or `types/`
const FORBIDDEN_UPWARD_IMPORTS = forbiddenImports(
  "../*.ts",
  "constants and types are the lowest layer and import no code above them"
);

// A later override replaces the options of `no-restricted-imports` for its files, so each set lists them all
const RULES = {
  everyFile: {
    // Imports. The compiler already checks `import type` and `export type`, through `verbatimModuleSyntax`
    "import/no-cycle": "error",
    "import/no-duplicates": "error",
    "import/first": "error",
    "import/no-self-import": "error",
    "typescript/no-import-type-side-effects": "error",
    // Declarations. The compiler already checks unused variables, through `noUnusedLocals`
    "no-use-before-define": ["error", { functions: true }],
    "no-var": "error",
    "prefer-const": "error",
    "no-shadow": "error",
    "no-param-reassign": "error",
    "no-array-constructor": "error",
    // Control flow
    eqeqeq: "error",
    curly: ["error", "multi-line"],
    "no-nested-ternary": "error",
    "no-unneeded-ternary": "error",
    "no-else-return": "error",
    "no-lonely-if": "error",
    "no-useless-rename": "error",
    // Types
    "typescript/no-explicit-any": "error",
    "typescript/no-non-null-assertion": "error",
    // Comments and file names
    "no-inline-comments": "error",
    "unicorn/filename-case": ["error", { case: "camelCase" }]
  },
  // `types/` and `constants/` keep kebab-case file names, every other folder uses camelCase
  kebabCaseFileNames: {
    "unicorn/filename-case": ["error", { case: "kebabCase" }]
  },
  // Advisory: each prints a warning and does not fail the check
  advisory: {
    "prefer-destructuring": "warn",
    complexity: ["warn", 8],
    "max-depth": ["warn", 3],
    "max-lines-per-function": ["warn", { max: 60, skipBlankLines: true, skipComments: true }]
  },
  // A test wraps its cases in one long `describe` callback, so the length limit does not apply
  testFiles: {
    "max-lines-per-function": "off"
  },
  // Repo tooling, one folder per job: no packages
  toolingTopLevel: {
    "no-restricted-imports": ["error", { patterns: [FORBIDDEN_PACKAGE_IMPORTS] }]
  },
  // The lowest layer of a tooling job: no packages, nothing from the code above it
  toolingConstantsAndTypes: {
    "no-restricted-imports": [
      "error",
      { patterns: [FORBIDDEN_PACKAGE_IMPORTS, FORBIDDEN_UPWARD_IMPORTS] }
    ]
  },
  // The middle layer, one folder below `lib/`: no `lib/index.ts`, no extensions
  libTopLevel: {
    "no-restricted-imports": [
      "error",
      { paths: [forbiddenLibIndex("../index.ts")], patterns: [FORBIDDEN_EXTENSION_IMPORTS] }
    ]
  },
  // Folders inside a topic: `../index.ts` is the topic's own index, `../../index.ts` is `lib/index.ts`
  libInsideTopic: {
    "no-restricted-imports": [
      "error",
      { paths: [forbiddenLibIndex("../../index.ts")], patterns: [FORBIDDEN_EXTENSION_IMPORTS] }
    ]
  },
  // A Pi package never imports a Claude Code package
  piPackage: {
    "no-restricted-imports": [
      "error",
      {
        patterns: [
          forbiddenImports(
            "**/claude-code/**",
            "a Pi package must not import a Claude Code package"
          )
        ]
      }
    ]
  },
  // A Claude Code package never imports a Pi package
  claudeCodePackage: {
    "no-restricted-imports": [
      "error",
      {
        patterns: [
          forbiddenImports("**/pi/**", "a Claude Code package must not import a Pi package")
        ]
      }
    ]
  }
} satisfies Record<string, NonNullable<OxlintConfig["rules"]>>;

const config: OxlintConfig = {
  plugins: ["import", "typescript", "unicorn"],
  // Only the rules below run, not the default set
  categories: { correctness: "off" },
  ignorePatterns: ["**/node_modules/**", "**/dist/**", "**/coverage/**", "**/.tsbuild/**"],
  rules: { ...RULES.everyFile, ...RULES.advisory },
  overrides: [
    { files: ["**/types/**", "**/constants/**"], rules: RULES.kebabCaseFileNames },
    { files: ["**/*.test.ts", "**/*.test.tsx"], rules: RULES.testFiles },
    { files: ["tooling/*/*.ts"], rules: RULES.toolingTopLevel },
    {
      files: ["tooling/*/constants/*.ts", "tooling/*/types/*.ts"],
      rules: RULES.toolingConstantsAndTypes
    },
    { files: ["lib/pi/*.ts", "lib/statusline/*.ts"], rules: RULES.libTopLevel },
    { files: ["lib/*/*/*.ts"], rules: RULES.libInsideTopic },
    {
      files: ["packages/extensions/pi/**/*.ts", "packages/extensions/pi/**/*.tsx"],
      rules: RULES.piPackage
    },
    {
      files: [
        "packages/extensions/claude-code/**/*.ts",
        "packages/extensions/claude-code/**/*.tsx"
      ],
      rules: RULES.claudeCodePackage
    }
  ]
};

export default config;
