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
        {
            // Metro gives the app the URL of a `.wasm` file. Node can fetch only a `data:` URL.
            name: "wasm-url",
            enforce: "pre",
            load: (id) =>
                id.endsWith(".wasm")
                    ? `export default "data:application/wasm;base64,${readFileSync(id, "base64")}"`
                    : undefined,
        },
    ],
    test: {
        include: ["src/**/*.test.ts"],
        // Lets a test mock `react-native-svg`, which the icons import and Node can't load, and load
        // `workload-uniffi` from the start again.
        server: { deps: { inline: [/lucide-react-native/, /workload-uniffi/] } },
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
