import { desc, eq, max, notInArray } from "drizzle-orm";
import { alias } from "drizzle-orm/sqlite-core";
import type { Database, Transaction } from "../storage/database";
import { encodeProgram } from "./program-text";
import { programs, type SaveReason, saves, toHex, versions, versionText } from "./schema";

const mergeWindow = 10 * 60_000;

export interface SavedProgram {
    id: string;
    text: string;
    savedAt: number;
}

export function listPrograms({ transact }: Database): Promise<SavedProgram[]> {
    const own = alias(saves, "own");
    return transact((tx) => {
        const lastSave = tx
            .select({ position: max(own.position) })
            .from(own)
            .where(eq(own.programId, programs.id));
        return tx
            .select({ id: programs.id, text: versionText, savedAt: saves.savedAt })
            .from(programs)
            .innerJoin(saves, eq(saves.position, lastSave))
            .innerJoin(versions, eq(versions.hash, saves.hash))
            .orderBy(desc(programs.openedAt));
    });
}

export function createProgram({ transact }: Database, text: string): Promise<SavedProgram> {
    return transact(async (tx) => {
        const id = crypto.randomUUID();
        await tx.insert(programs).values({ id, openedAt: await nextOpening(tx) });
        return { id, text, savedAt: await save(tx, id, text, "created") };
    });
}

export function saveProgram({ transact }: Database, id: string, text: string): Promise<number> {
    return transact((tx) => save(tx, id, text, "edit"));
}

export function openProgram({ transact }: Database, id: string): Promise<void> {
    return transact(async (tx) => {
        await tx
            .update(programs)
            .set({ openedAt: await nextOpening(tx) })
            .where(eq(programs.id, id));
    });
}

export function deleteProgram({ transact }: Database, id: string): Promise<void> {
    return transact(async (tx) => {
        await tx.delete(saves).where(eq(saves.programId, id));
        await tx.delete(programs).where(eq(programs.id, id));
        await deleteUnusedVersions(tx);
    });
}

/**
 * Adds a save, or replaces the last one if both are edits and the one before is recent. That
 * leaves the text from before a series of edits, and a checkpoint about every ten minutes.
 */
async function save(
    tx: Transaction,
    programId: string,
    text: string,
    reason: SaveReason,
): Promise<number> {
    const digest = await crypto.subtle.digest("SHA-256", encodeProgram(text));
    const hash = toHex(new Uint8Array(digest));
    const [current, previous] = await tx
        .select()
        .from(saves)
        .where(eq(saves.programId, programId))
        .orderBy(desc(saves.position))
        .limit(2);
    if (current?.hash === hash) return current.savedAt;
    const savedAt = Date.now();
    await tx.insert(versions).values({ hash, text }).onConflictDoNothing();
    const bothEdits = reason === "edit" && current?.reason === "edit";
    // The time is negative if the clock was set back.
    if (bothEdits && previous && Math.abs(savedAt - previous.savedAt) < mergeWindow) {
        await tx.update(saves).set({ hash, savedAt }).where(eq(saves.position, current.position));
        await deleteUnusedVersions(tx);
    } else {
        await tx
            .insert(saves)
            .values({ id: crypto.randomUUID(), programId, hash, savedAt, reason });
    }
    return savedAt;
}

async function deleteUnusedVersions(tx: Transaction) {
    const used = tx.select({ hash: saves.hash }).from(saves);
    await tx.delete(versions).where(notInArray(versions.hash, used));
}

async function nextOpening(tx: Transaction): Promise<number> {
    const [last] = await tx.select({ openedAt: max(programs.openedAt) }).from(programs);
    return Math.max(Date.now(), (last?.openedAt ?? 0) + 1);
}
