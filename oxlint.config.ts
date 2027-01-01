import type { OxlintConfig } from "oxlint";

function forbiddenImportsOf(
  group: string[],
  message: string
): { group: string[]; message: string } {
  return { group, message };
}

function forbiddenImports(group: string, message: string): { group: string[]; message: string } {
  return forbiddenImportsOf([group], message);
}

const FORBIDDEN_CONSUMER_IMPORTS = {
  group: ["**/extensions/**", "**/skills/**"],
  message: "shared code must not import extensions or skills"
};

const FORBIDDEN_SHARED_PATH_IMPORTS = forbiddenImports(
  "**/shared/**",
  "import a shared package by name, not by path"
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

const CORE_SRC = "packages/shared/statusline/src";

// The layers of the statusline library, each with the layers it must not import.
// `core/` imports no layer, and `adapter/` and `renderer/` never import each other.
const LIBRARY_LAYERS: Record<string, string[]> = {
  core: ["adapter", "renderer"],
  adapter: ["renderer"],
  renderer: ["adapter"]
};

/** The import rule of one library layer: it must not import the layers that LIBRARY_LAYERS lists for it. */
function createLibraryLayerRule(
  layer: string,
  forbidden: string[]
): NonNullable<OxlintConfig["rules"]> {
  return {
    "no-restricted-imports": [
      "error",
      {
        patterns: [
          FORBIDDEN_CONSUMER_IMPORTS,
          forbiddenImportsOf(
            forbidden.map(name => `**/${name}/**`),
            `${layer}/ must not import ${forbidden.join(" or ")}/`
          )
        ]
      }
    ]
  };
}

// A later override replaces the options of `no-restricted-imports` for its files, so each set lists them all
const RULES = {
  everyFile: {
    // Imports. The compiler already checks `import type` and `export type`, through `verbatimModuleSyntax`
    "import/no-cycle": "error",
    "import/no-duplicates": "error",
    // Also covers `export … from`, and a type import or export split from a value one of the same module
    "no-duplicate-imports": ["error", { includeExports: true }],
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
    "default-case": "error",
    "func-style": ["error", "declaration"],
    curly: ["error", "multi-line"],
    "no-nested-ternary": "error",
    "no-unneeded-ternary": "error",
    "no-else-return": "error",
    "no-lonely-if": "error",
    "no-useless-rename": "error",
    // Types
    "typescript/no-explicit-any": "error",
    "typescript/no-non-null-assertion": "error",
    // A type error is fixed in the code, never silenced with a comment
    "typescript/ban-ts-comment": [
      "error",
      { "ts-expect-error": true, "ts-ignore": true, "ts-nocheck": true, "ts-check": false }
    ],
    // File names
    "unicorn/filename-case": ["error", { case: "camelCase" }]
  },
  // `types/` and `constants/` keep kebab-case file names, every other folder uses camelCase
  kebabCaseFileNames: {
    "unicorn/filename-case": ["error", { case: "kebabCase" }]
  },
  // A component file is named like its component, which starts with a capital
  pascalCaseFileNames: {
    "unicorn/filename-case": ["error", { case: "pascalCase" }]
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
  // A shared package never imports the packages that use it
  sharedPackage: {
    "no-restricted-imports": ["error", { patterns: [FORBIDDEN_CONSUMER_IMPORTS] }]
  },
  // A Pi package never imports a Claude Code package, and imports shared code by name
  piPackage: {
    "no-restricted-imports": [
      "error",
      {
        patterns: [
          forbiddenImports(
            "**/claude-code/**",
            "a Pi package must not import a Claude Code package"
          ),
          FORBIDDEN_SHARED_PATH_IMPORTS
        ]
      }
    ]
  },
  // A Claude Code package never imports a Pi package, and imports shared code by name
  claudeCodePackage: {
    "no-restricted-imports": [
      "error",
      {
        patterns: [
          forbiddenImports("**/pi/**", "a Claude Code package must not import a Pi package"),
          FORBIDDEN_SHARED_PATH_IMPORTS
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
    { files: ["**/components/*.tsx"], rules: RULES.pascalCaseFileNames },
    { files: ["**/*.test.ts", "**/*.test.tsx"], rules: RULES.testFiles },
    { files: ["tooling/*/*.ts"], rules: RULES.toolingTopLevel },
    {
      files: ["tooling/*/constants/*.ts", "tooling/*/types/*.ts"],
      rules: RULES.toolingConstantsAndTypes
    },
    { files: ["packages/shared/**/*.ts"], rules: RULES.sharedPackage },
    // After the shared override, which these rules replace for their files
    ...Object.entries(LIBRARY_LAYERS).map(([layer, forbidden]) => ({
      files: [`${CORE_SRC}/${layer}/**/*.ts`],
      rules: createLibraryLayerRule(layer, forbidden)
    })),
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
