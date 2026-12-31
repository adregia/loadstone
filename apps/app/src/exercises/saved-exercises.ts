import { and, eq, ne } from "drizzle-orm";
import type { Database, Transaction } from "../storage/database";
import {
    type Exercise,
    type ExerciseDefinition,
    toNameKey,
    type UserExerciseDetails,
} from "./exercise";
import { exercises, userExerciseDetails } from "./schema";

export class EmptyNameError extends Error {}

export class NameTakenError extends Error {}

export class BuiltInExerciseError extends Error {}

export function syncBuiltIns(
    { transact }: Database,
    builtIns: readonly ExerciseDefinition[],
): Promise<void> {
    return transact(async (tx) => {
        const rows = new Map(
            (await tx.select().from(exercises)).map((row) => [row.nameKey, row] as const),
        );
        const missing = [];
        for (const builtIn of builtIns) {
            const row = rows.get(toNameColumns(builtIn.name).nameKey);
            if (!row) {
                missing.push(newRow(builtIn, "built-in"));
                continue;
            }
            const customKeepsTheName = row.source === "custom";
            if (customKeepsTheName || isSame(row, builtIn)) continue;
            await tx.update(exercises).set(toColumns(builtIn)).where(eq(exercises.id, row.id));
        }
        if (missing.length > 0) await tx.insert(exercises).values(missing);
    });
}

export function listExercises({ transact }: Database): Promise<Exercise[]> {
    return transact((tx) =>
        tx
            .select({
                id: exercises.id,
                name: exercises.name,
                defaultEquipment: exercises.defaultEquipment,
                primaryMuscles: exercises.primaryMuscles,
                secondaryMuscles: exercises.secondaryMuscles,
                searchAliases: exercises.searchAliases,
                instructions: userExerciseDetails.instructions,
                videoUrl: userExerciseDetails.videoUrl,
                source: exercises.source,
            })
            .from(exercises)
            .leftJoin(userExerciseDetails, eq(userExerciseDetails.exerciseId, exercises.id))
            .orderBy(exercises.nameKey),
    );
}

export function addExercise({ transact }: Database, definition: ExerciseDefinition): Promise<void> {
    return transact(async (tx) => {
        const row = newRow(definition, "custom");
        await checkName(tx, row);
        await tx.insert(exercises).values(row);
    });
}

export function renameExercise({ transact }: Database, id: string, name: string): Promise<void> {
    return transact(async (tx) => {
        await checkCustom(tx, id);
        const columns = toNameColumns(name);
        await checkName(tx, { id, ...columns });
        await tx.update(exercises).set(columns).where(eq(exercises.id, id));
    });
}

export function deleteExercise({ transact }: Database, id: string): Promise<void> {
    return transact(async (tx) => {
        await checkCustom(tx, id);
        await tx.delete(userExerciseDetails).where(eq(userExerciseDetails.exerciseId, id));
        await tx.delete(exercises).where(eq(exercises.id, id));
    });
}

export function saveDetails(
    { transact }: Database,
    exerciseId: string,
    details: UserExerciseDetails,
): Promise<void> {
    const instructions = toSavedText(details.instructions);
    const videoUrl = toSavedText(details.videoUrl);
    return transact(async (tx) => {
        await tx
            .insert(userExerciseDetails)
            .values({ exerciseId, instructions, videoUrl })
            .onConflictDoUpdate({
                target: userExerciseDetails.exerciseId,
                set: { instructions, videoUrl },
            });
    });
}

async function checkName(tx: Transaction, { id, nameKey }: { id: string; nameKey: string }) {
    const [holder] = await tx
        .select({ id: exercises.id })
        .from(exercises)
        .where(and(eq(exercises.nameKey, nameKey), ne(exercises.id, id)));
    if (holder) throw new NameTakenError("Another exercise has this name.");
}

async function checkCustom(tx: Transaction, id: string) {
    const [builtIn] = await tx
        .select({ id: exercises.id })
        .from(exercises)
        .where(and(eq(exercises.id, id), eq(exercises.source, "built-in")));
    if (builtIn) throw new BuiltInExerciseError("A built-in exercise can't be renamed or deleted.");
}

function newRow(definition: ExerciseDefinition, source: Exercise["source"]) {
    return {
        id: crypto.randomUUID(),
        ...toColumns(definition),
        source,
        createdAt: Date.now(),
    };
}

function toColumns(definition: ExerciseDefinition) {
    const { name, primaryMuscles, secondaryMuscles, searchAliases } = definition;
    return {
        ...toNameColumns(name),
        defaultEquipment: toSavedText(definition.defaultEquipment),
        primaryMuscles,
        secondaryMuscles,
        searchAliases,
    };
}

/** Workload trims the names in a program, so a name with spaces around it would never match. */
function toNameColumns(text: string) {
    const name = text.trim();
    if (name === "") throw new EmptyNameError("An exercise needs a name.");
    return { name, nameKey: toNameKey(name) };
}

function toSavedText(text: string | null): string | null {
    const trimmed = text?.trim() ?? "";
    return trimmed === "" ? null : trimmed;
}

function isSame(a: ExerciseDefinition, b: ExerciseDefinition): boolean {
    return JSON.stringify(toColumns(a)) === JSON.stringify(toColumns(b));
}
