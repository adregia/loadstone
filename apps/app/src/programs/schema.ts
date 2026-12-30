import { type SQL, sql } from "drizzle-orm";
import { customType, index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { decodeProgram, encodeProgram } from "./program-text";

export function toHex(bytes: Uint8Array): string {
    return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function fromHex(hex: string): Uint8Array {
    return Uint8Array.from(hex.match(/../g) ?? [], (pair) => parseInt(pair, 16));
}

/**
 * Program text, stored as the bytes of its file. SQLite converts them to and from hex because
 * expo-sqlite can't pass BLOBs safely on the Web: it binds an empty one as NULL, and when a query
 * returns several rows, it overwrites the BLOBs of all but the first.
 */
const programText = customType<{ data: string; driverData: string }>({
    dataType: () => "blob",
    toDriver: (value) => sql`unhex(${toHex(encodeProgram(value))})`,
    fromDriver: (hex) => decodeProgram(fromHex(hex)),
});

export const programs = sqliteTable("programs", {
    id: text().primaryKey(),
    openedAt: integer("opened_at").notNull(),
});

export const versions = sqliteTable("versions", {
    hash: text().primaryKey(),
    text: programText().notNull(),
});

export const saves = sqliteTable(
    "saves",
    {
        position: integer().primaryKey(),
        id: text().notNull().unique(),
        programId: text("program_id")
            .notNull()
            .references(() => programs.id),
        hash: text()
            .notNull()
            .references(() => versions.hash),
        savedAt: integer("saved_at").notNull(),
        reason: text({ enum: ["created", "edit"] }).notNull(),
    },
    (table) => [index("saves_by_program").on(table.programId)],
);

export type SaveReason = typeof saves.$inferSelect.reason;

/** Selects `versions.text`. The column itself would arrive as a BLOB. */
export const versionText: SQL<string> = sql`hex(${versions.text})`.mapWith(versions.text);
