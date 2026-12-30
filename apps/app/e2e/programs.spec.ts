/// <reference types="node" />
import { readFile } from "node:fs/promises";
import { expect } from "@playwright/test";
import { Loadstone, test } from "./loadstone";

test("a program made from a sample is there on every screen after a reload", async ({
    app,
    page,
}) => {
    await app.createFrom("Four-Day Strength Block");
    await expect(app.openProgramButton("Four-Day Strength Block")).toBeVisible();
    for (const path of ["/", "/table", "/calendar", "/wkl"]) {
        await page.goto(path);
        await expect(app.openProgramButton("Four-Day Strength Block")).toBeVisible();
    }
});

test("pasted text gets the chosen name, and can be copied as text", async ({
    app,
    page,
    context,
}) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    const dialog = app.newProgram;
    await dialog.getByRole("radio", { name: "Pasted text", exact: true }).click();
    await dialog
        .getByRole("textbox", { name: "Program text" })
        .fill("---\ntitle: Pasted\n---\n# Week 1\n");
    await dialog.getByRole("textbox", { name: "Name" }).fill("Autumn block");
    await dialog.getByRole("button", { name: "Create program" }).click();
    await expect(app.openProgramButton("Autumn block")).toBeVisible();

    await app.openShare();
    await app.share.getByRole("button", { name: /^Copy as text/ }).click();
    await expect(app.share.getByText("Copied to the clipboard")).toBeVisible();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
        "---\ntitle: Autumn block\n---\n# Week 1\n",
    );
});

test("an imported file is shared with exactly the same bytes", async ({ app, page }) => {
    const bytes = Buffer.from("\uFEFF---\r\ntitle: Força 力\r\n---\r\n# Week 1\r\n\0 end");
    await app.importFile(app.newProgram, "força.wkl", bytes);
    await expect(app.newProgram).toBeHidden();
    await page.reload();

    await app.openShare();
    const download = page.waitForEvent("download");
    await app.share.getByRole("button", { name: /^Save as a file/ }).click();
    expect(await readFile(await (await download).path())).toEqual(bytes);
});

test("a file that isn't UTF-8 is refused, and another can be imported", async ({ app }) => {
    await app.importFile(app.newProgram, "latin1.wkl", Buffer.from("# Força", "latin1"));
    await expect(app.newProgram.getByRole("alert")).toHaveText(/isn’t UTF-8 text/);
    await app.importFile(app.newProgram, "good.wkl", Buffer.from("---\ntitle: Good\n---\n"));
    await expect(app.openProgramButton("Good")).toBeVisible();
});

test("a program can be found and switched to, and stays open after a reload", async ({
    app,
    page,
}) => {
    await app.createFrom("Blank program", "Spring");
    await expect(app.openProgramButton("Spring")).toBeVisible();
    await app.startProgram();
    await app.createFrom("Blank program", "Summer");
    await expect(app.openProgramButton("Summer")).toBeVisible();

    await app.openPrograms();
    const search = app.programs.getByRole("textbox", { name: "Find a program" });
    await search.fill("winter");
    await expect(app.programs.getByRole("listitem")).toHaveCount(0);
    await expect(app.programs.getByText("No program has “winter” in its title.")).toBeVisible();
    await search.fill("SPR");
    await expect(app.programs.getByRole("listitem")).toHaveCount(1);
    await app.programs.getByRole("button", { name: /^Spring/ }).click();
    await expect(app.openProgramButton("Spring")).toBeVisible();
    await page.reload();
    await expect(app.openProgramButton("Spring")).toBeVisible();
});

test("a new name lasts, even if the page is reloaded at once", async ({ app, page }) => {
    await app.createFrom("Upper / Lower Hypertrophy");
    await app.rename("Renamed");
    await expect(app.openProgramButton("Renamed")).toBeVisible();
    await page.reload();
    await expect(app.openProgramButton("Renamed")).toBeVisible();
});

test("deleting a program asks first, opens the one before it, and lasts", async ({ app, page }) => {
    await app.createFrom("Blank program", "Kept");
    await expect(app.openProgramButton("Kept")).toBeVisible();
    await app.startProgram();
    await app.createFrom("Blank program", "Unwanted");
    await expect(app.openProgramButton("Unwanted")).toBeVisible();

    await page.getByRole("button", { name: "Delete", exact: true }).click();
    const warning = page.getByRole("dialog", { name: "Delete this program?" });
    await expect(warning).toContainText("“Unwanted”");
    await warning.getByRole("button", { name: "Cancel" }).click();
    await expect(app.openProgramButton("Unwanted")).toBeVisible();

    await app.deleteProgram();
    await expect(app.openProgramButton("Kept")).toBeVisible();
    await page.reload();
    await expect(app.openProgramButton("Kept")).toBeVisible();
    await app.deleteProgram();
    await expect(app.newProgram).toBeVisible();
});

test("a change that can't be saved is kept, and saves once there's room", async ({
    app,
    page,
    context,
}) => {
    await app.createFrom("Blank program", "Before");
    await expect(app.openProgramButton("Before")).toBeVisible();
    const browser = await context.newCDPSession(page);
    const { origin } = new URL(page.url());

    await browser.send("Storage.overrideQuotaForOrigin", { origin, quotaSize: 1 });
    await app.rename("While full");
    await expect(page.getByText("Not saved").filter({ visible: true })).toBeVisible();
    await expect(app.openProgramButton("While full")).toBeVisible();

    await browser.send("Storage.overrideQuotaForOrigin", { origin });
    await app.rename("After");
    await app.waitUntilSaved();
    await expect(page.getByText("Not saved")).toHaveCount(0);
    await page.reload();
    await expect(app.openProgramButton("After")).toBeVisible();
});

test("a second tab says it can't open the programs, and can once the first is closed", async ({
    app,
    page,
    context,
}) => {
    await app.createFrom("Blank program", "Shared");
    await expect(app.openProgramButton("Shared")).toBeVisible();
    const second = new Loadstone(await context.newPage());
    await second.page.goto("/");
    const failure = second.page.getByRole("heading", { name: "Your programs didn’t open" });
    await expect(failure).toBeVisible();

    await page.close();
    const retry = second.page.getByRole("button", { name: "Try again" });
    await expect(async () => {
        if (await retry.isVisible()) await retry.click();
        await expect(second.openProgramButton("Shared")).toBeVisible({ timeout: 1000 });
    }).toPass();
});
