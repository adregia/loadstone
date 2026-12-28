import { defineConfig, globalIgnores } from "eslint/config";
import expo from "eslint-config-expo/flat.js";
import { configs } from "typescript-eslint";

export default defineConfig(
    globalIgnores([
        "**/.expo/",
        "**/dist/",
        "**/expo-env.d.ts",
        "apps/app/android/",
        "apps/app/ios/",
    ]),
    expo,
    {
        files: ["**/*.{ts,tsx}"],
        extends: [configs.strictTypeChecked, configs.stylisticTypeChecked],
        languageOptions: {
            parserOptions: {
                projectService: true,
                tsconfigRootDir: import.meta.dirname,
            },
        },
    },
);
