import { readFileSync } from "node:fs";
import { defineConfig } from "vitest/config";

export default defineConfig({
    plugins: [
        {
            // Does what `babel-plugin-inline-import` does in the app.
            name: "inline-sql",
            enforce: "pre",
            load: (id) =>
                id.endsWith(".sql")
                    ? `export default ${JSON.stringify(readFileSync(id, "utf8"))}`
                    : undefined,
        },
    ],
    test: {
        include: ["src/**/*.test.ts"],
        // Lets a test mock `react-native-svg`, which the icons import and Node can't load.
        server: { deps: { inline: [/lucide-react-native/] } },
        coverage: {
            enabled: true,
            reporter: ["text"],
            include: ["src/{exercises,language,programs,record,storage}/*.ts"],
            exclude: [
                "src/programs/device-program-store.ts",
                "src/programs/files.ts",
                "src/programs/use-action.ts",
                "src/programs/use-now.ts",
                "src/storage/device-database.ts",
                "src/storage/node-connection.ts",
            ],
            thresholds: { lines: 100, functions: 100, branches: 90 },
        },
    },
});
