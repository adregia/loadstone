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
    // Lets a test mock `react-native-svg`, which the icons import and Node can't load.
    test: { server: { deps: { inline: [/lucide-react-native/] } } },
});
