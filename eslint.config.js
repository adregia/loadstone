import { getStaticValue } from "@eslint-community/eslint-utils";
import react from "@eslint-react/eslint-plugin";
import { defineConfig, globalIgnores } from "eslint/config";
import expo from "eslint-config-expo/flat.js";
import tailwind from "eslint-plugin-better-tailwindcss";
import { getDefaultSelectors } from "eslint-plugin-better-tailwindcss/defaults";
import { configs } from "typescript-eslint";

/** Reports a `style` property whose value is known when the code is written. */
const noStaticStyle = {
    meta: {
        type: "suggestion",
        schema: [],
        messages: { static: "Use a class for a fixed value. `style` is for open-ended ones." },
    },
    create: (context) => ({
        "JSXAttribute[name.name=/^style$|Style$/] ObjectExpression > Property"(node) {
            if (getStaticValue(node.value, context.sourceCode.getScope(node))) {
                context.report({ node, messageId: "static" });
            }
        },
    }),
};

export default defineConfig(
    globalIgnores([
        "**/.expo/",
        "**/dist/",
        "**/expo-env.d.ts",
        "**/playwright-report/",
        "**/test-results/",
        "apps/app/android/",
        "apps/app/ios/",
    ]),
    expo,
    {
        rules: {
            "import/order": [
                "error",
                {
                    groups: ["builtin", "external", "internal", "parent", "sibling", "index"],
                    pathGroups: [{ pattern: "@loadstone/**", group: "internal" }],
                    pathGroupsExcludedImportTypes: ["builtin"],
                    "newlines-between": "never",
                    alphabetize: { order: "asc", caseInsensitive: true },
                    named: true,
                },
            ],
        },
    },
    {
        files: ["**/*.{ts,tsx}"],
        extends: [
            configs.strictTypeChecked,
            configs.stylisticTypeChecked,
            react.configs["strict-type-checked"],
            react.configs["disable-conflict-eslint-plugin-react"],
            react.configs["disable-conflict-eslint-plugin-react-hooks"],
        ],
        languageOptions: {
            parserOptions: {
                projectService: true,
                tsconfigRootDir: import.meta.dirname,
            },
        },
    },
    {
        files: ["apps/app/**/*.{ts,tsx}"],
        ignores: ["apps/app/src/language/**"],
        rules: {
            "no-restricted-imports": [
                "error",
                {
                    patterns: [
                        {
                            group: ["workload-uniffi"],
                            message: "Use `src/language`, which loads it first.",
                        },
                    ],
                },
            ],
        },
    },
    {
        files: ["**/*.tsx"],
        extends: [tailwind.configs["correctness-error"]],
        plugins: { loadstone: { rules: { "no-static-style": noStaticStyle } } },
        rules: { "loadstone/no-static-style": "error" },
        settings: {
            "better-tailwindcss": {
                cwd: `${import.meta.dirname}/apps/app`,
                tailwindConfig: `${import.meta.dirname}/apps/app/tailwind.config.js`,
                tsconfig: `${import.meta.dirname}/apps/app/tsconfig.json`,
                selectors: [
                    ...getDefaultSelectors(),
                    // The components keep their class names in maps with these names.
                    {
                        kind: "variable",
                        name: "^(variants|tones)$",
                        match: [{ type: "objectValues" }],
                    },
                ],
            },
        },
    },
);
