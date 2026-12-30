import { defineConfig } from "vitest/config";

export default defineConfig({
    // Lets a test mock `react-native-svg`, which the icons import and Node can't load.
    test: { server: { deps: { inline: [/lucide-react-native/] } } },
});
