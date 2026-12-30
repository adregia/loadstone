import { desc, eq, max, notInArray } from "drizzle-orm";
import { alias } from "drizzle-orm/sqlite-core";
import type { Database, Transaction } from "../storage/database";
import { encodeProgram } from "./program-text";
import { programs, saves, toHex, versions, versionText } from "./schema";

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
        return { id, text, savedAt: await save(tx, id, text) };
    });
}

export function saveProgram({ transact }: Database, id: string, text: string): Promise<number> {
    return transact((tx) => save(tx, id, text));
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
        const used = tx.select({ hash: saves.hash }).from(saves);
        await tx.delete(versions).where(notInArray(versions.hash, used));
    });
}

async function save(tx: Transaction, programId: string, text: string): Promise<number> {
    const digest = await crypto.subtle.digest("SHA-256", encodeProgram(text));
    const hash = toHex(new Uint8Array(digest));
    const [current] = await tx
        .select({ hash: saves.hash, savedAt: saves.savedAt })
        .from(saves)
        .where(eq(saves.programId, programId))
        .orderBy(desc(saves.position))
        .limit(1);
    if (current?.hash === hash) return current.savedAt;
    const savedAt = Date.now();
    await tx.insert(versions).values({ hash, text }).onConflictDoNothing();
    await tx.insert(saves).values({ id: crypto.randomUUID(), programId, hash, savedAt });
    return savedAt;
}

async function nextOpening(tx: Transaction): Promise<number> {
    const [last] = await tx.select({ openedAt: max(programs.openedAt) }).from(programs);
    return Math.max(Date.now(), (last?.openedAt ?? 0) + 1);
}
