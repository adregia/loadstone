import { expect, type Locator, type Page, test as base } from "@playwright/test";

export class Loadstone {
    readonly newProgram: Locator;
    readonly programs: Locator;
    readonly share: Locator;

    constructor(readonly page: Page) {
        this.newProgram = page.getByRole("dialog", { name: "New program" });
        this.programs = page.getByRole("group", { name: "Programs" });
        this.share = page.getByRole("dialog", { name: "Share program" });
    }

    openProgramButton(title: string): Locator {
        return this.page.getByRole("button", { name: `Program: ${title}`, exact: true });
    }

    async openPrograms() {
        await this.page.getByRole("button", { name: /^Program: / }).click();
    }

    async waitUntilSaved() {
        await this.openPrograms();
        const open = this.programs.locator("[aria-current=true]");
        await expect(open).toContainText("Saved just now");
        await this.page.keyboard.press("Escape");
        await expect(this.programs).toBeHidden();
    }

    async startProgram() {
        await this.openPrograms();
        await this.programs.getByRole("button", { name: "New program" }).click();
    }

    async createFrom(source: string, name?: string) {
        await this.newProgram.getByRole("radio", { name: source, exact: true }).click();
        if (name) await this.newProgram.getByRole("textbox", { name: "Name" }).fill(name);
        await this.newProgram.getByRole("button", { name: "Create program" }).click();
    }

    async importFile(container: Locator, name: string, buffer: Buffer) {
        const chooser = this.page.waitForEvent("filechooser");
        await container.getByRole("button", { name: "Import a .wkl file" }).click();
        await (await chooser).setFiles({ name, mimeType: "application/octet-stream", buffer });
    }

    async rename(name: string) {
        await this.openPrograms();
        await this.programs.getByRole("button", { name: "Rename this program" }).click();
        const dialog = this.page.getByRole("dialog", { name: "Rename program" });
        await dialog.getByRole("textbox", { name: "Name" }).fill(name);
        await dialog.getByRole("button", { name: "Rename" }).click();
    }

    async openShare() {
        await this.page.getByRole("button", { name: "Share", exact: true }).click();
    }

    async deleteProgram() {
        await this.page.getByRole("button", { name: "Delete", exact: true }).click();
        await this.page.getByRole("button", { name: "Delete program" }).click();
    }
}

export const test = base.extend<{ app: Loadstone }>({
    app: async ({ page }, provide) => {
        await page.goto("/");
        await provide(new Loadstone(page));
    },
});
