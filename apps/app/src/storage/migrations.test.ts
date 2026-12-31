import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { generateSQLiteDrizzleJson, generateSQLiteMigration } from "drizzle-kit/api";
import { expect, test } from "vitest";
import generated from "./migrations/migrations";

const published = [
    "656b7ddf90d2b0fa2b1f5d458b3f3345ae083d1b24576215b3c7bb2bbd06061b",
    "686181a0e8572daa4fcf8cfe6cf1e2182372a379e7b0f500c3973a85e3d4f83c",
];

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
