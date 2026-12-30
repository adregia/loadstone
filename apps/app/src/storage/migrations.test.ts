import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { generateSQLiteDrizzleJson, generateSQLiteMigration } from "drizzle-kit/api";
import { expect, test } from "vitest";
import generated from "./migrations/migrations";

const published = ["899d595539a9c5f100f70e758df421d427257b6046ad31625535768153fa98e3"];

const schemas = import.meta.glob<Record<string, unknown>>("../*/schema.ts", { eager: true });

const files = Object.values(generated.migrations);

test("the migrations create the tables in every schema", async () => {
    const last = String(files.length - 1).padStart(4, "0");
    const snapshot = readFileSync(
        `${import.meta.dirname}/migrations/meta/${last}_snapshot.json`,
        "utf8",
    );
    const migrated: unknown = JSON.parse(snapshot);
    const missing = await generateSQLiteMigration(
        migrated,
        await generateSQLiteDrizzleJson(
            Object.fromEntries(Object.values(schemas).flatMap(Object.entries)),
        ),
    );
    expect(missing, "Run `pnpm migration` in apps/app.").toEqual([]);
});

test("published migrations never change, because devices have already run them", () => {
    const hashes = files.map((sql) => createHash("sha256").update(sql).digest("hex"));
    // If this fails on an existing hash, undo the change and add a migration instead.
    expect(hashes).toEqual(published);
});
