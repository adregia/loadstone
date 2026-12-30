import { defineConfig, devices } from "@playwright/test";

const port = 4173;

export default defineConfig({
    testDir: "e2e",
    fullyParallel: true,
    forbidOnly: !!process.env.CI,
    retries: process.env.CI ? 1 : 0,
    reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
    use: { baseURL: `http://localhost:${port}`, trace: "retain-on-failure" },
    projects: [
        { name: "desktop", use: devices["Desktop Chrome"] },
        { name: "phone", use: devices["Pixel 7"] },
    ],
    webServer: {
        // Metro's cache doesn't notice when only a `.sql` file changes.
        command: `expo export --platform web --clear && expo serve --port ${port}`,
        port,
        timeout: 180_000,
    },
});
