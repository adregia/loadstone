import { DatabaseSync } from "node:sqlite";
import { afterEach, beforeEach, expect, test } from "vitest";
import { type Database, openDatabase } from "../storage/database";
import { connectTo } from "../storage/node-connection";
import type { ExerciseDefinition } from "./exercise";
import {
    addExercise,
    BuiltInExerciseError,
    deleteExercise,
    EmptyNameError,
    listExercises,
    NameTakenError,
    renameExercise,
    saveDetails,
    syncBuiltIns,
} from "./saved-exercises";

let sqlite: DatabaseSync;
let database: Database;

beforeEach(async () => {
    sqlite = new DatabaseSync(":memory:");
    database = await openDatabase(connectTo(sqlite));
});

afterEach(() => {
    sqlite.close();
});

const squat: ExerciseDefinition = {
    name: "Squat",
    defaultEquipment: "barbell",
    primaryMuscles: ["quads", "glutes"],
    secondaryMuscles: ["adductors"],
    searchAliases: ["Back Squat"],
};
const plank: ExerciseDefinition = {
    name: "Plank",
    defaultEquipment: null,
    primaryMuscles: ["abs"],
    secondaryMuscles: [],
    searchAliases: [],
};
const sledRow: ExerciseDefinition = {
    name: "Sled Row",
    defaultEquipment: "Garage sled",
    primaryMuscles: ["upper back"],
    secondaryMuscles: ["biceps"],
    searchAliases: ["Drag Row"],
};
const details = { instructions: "Brace first.", videoUrl: "https://example.com/video" };
const noDetails = { instructions: null, videoUrl: null };

const names = async () => (await listExercises(database)).map(({ name }) => name);

async function find(name: string) {
    const exercise = (await listExercises(database)).find((it) => it.name === name);
    if (!exercise) throw new Error(`There's no exercise named ${name}.`);
    return exercise;
}

const storedRows = () => sqlite.prepare("SELECT * FROM exercises ORDER BY id").all();
const storedDetails = () => sqlite.prepare("SELECT * FROM user_exercise_details").all();

test("the first sync adds every built-in, without details", async () => {
    await syncBuiltIns(database, [squat, plank]);
    expect(await listExercises(database)).toEqual([
        { ...plank, ...noDetails, id: expect.any(String) as string, source: "built-in" },
        { ...squat, ...noDetails, id: expect.any(String) as string, source: "built-in" },
    ]);
});

test("a second sync writes nothing", async () => {
    await syncBuiltIns(database, [squat, plank]);
    const before = storedRows();
    sqlite.exec(`
        CREATE TRIGGER no_insert BEFORE INSERT ON exercises BEGIN SELECT RAISE(ABORT, ''); END;
        CREATE TRIGGER no_update BEFORE UPDATE ON exercises BEGIN SELECT RAISE(ABORT, ''); END;`);
    await syncBuiltIns(database, [squat, plank]);
    expect(storedRows()).toEqual(before);
});

test.each<[string, Partial<ExerciseDefinition>]>([
    ["name's case", { name: "SQUAT" }],
    ["default equipment", { defaultEquipment: "safety bar" }],
    ["primary muscles", { primaryMuscles: ["quads"] }],
    ["secondary muscles", { secondaryMuscles: [] }],
    ["search aliases", { searchAliases: ["Back Squat", "High-Bar Squat"] }],
])("a built-in's new %s arrives, and its id and details stay", async (_, change) => {
    await syncBuiltIns(database, [squat, plank]);
    const { id } = await find("Squat");
    await saveDetails(database, id, details);
    await syncBuiltIns(database, [{ ...squat, ...change }, plank]);
    expect(await listExercises(database)).toMatchObject([
        { ...plank, ...noDetails },
        { ...squat, ...change, ...details, id, source: "built-in" },
    ]);
});

test("a built-in with spaces around its name is the same one at the next start", async () => {
    const padded = { ...squat, name: " Squat " };
    await syncBuiltIns(database, [padded]);
    await syncBuiltIns(database, [padded]);
    expect(await names()).toEqual(["Squat"]);
});

test("a new built-in appears, and one that left the list stays", async () => {
    await syncBuiltIns(database, [squat]);
    const { id } = await find("Squat");
    await syncBuiltIns(database, [plank]);
    expect(await names()).toEqual(["Plank", "Squat"]);
    expect((await find("Squat")).id).toBe(id);
});

test("a custom exercise keeps its name when a new built-in has the same one", async () => {
    await addExercise(database, { ...sledRow, name: "plank" });
    const custom = await find("plank");
    await saveDetails(database, custom.id, details);
    await syncBuiltIns(database, [squat, plank]);
    expect(await names()).toEqual(["plank", "Squat"]);
    expect(await find("plank")).toEqual({ ...custom, ...details });
});

test("a sync that fails changes nothing", async () => {
    await syncBuiltIns(database, [squat]);
    const before = storedRows();
    sqlite.exec(`CREATE TRIGGER full BEFORE INSERT ON exercises
        BEGIN SELECT RAISE(ABORT, 'disk full'); END`);
    await expect(
        syncBuiltIns(database, [{ ...squat, defaultEquipment: "machine" }, plank]),
    ).rejects.toThrow();
    expect(storedRows()).toEqual(before);
});

test("a custom exercise can have any equipment", async () => {
    await addExercise(database, sledRow);
    expect(await listExercises(database)).toEqual([
        { ...sledRow, ...noDetails, id: expect.any(String) as string, source: "custom" },
    ]);
});

test("spaces around a custom name or its equipment are dropped, and spaces inside are kept", async () => {
    await addExercise(database, {
        ...sledRow,
        name: " \tSled  Row\n",
        defaultEquipment: " Garage  sled ",
    });
    await addExercise(database, { ...sledRow, name: "No Equipment", defaultEquipment: "  " });
    expect(await listExercises(database)).toMatchObject([
        { name: "No Equipment", defaultEquipment: null },
        { name: "Sled  Row", defaultEquipment: "Garage  sled" },
    ]);
    await addExercise(database, sledRow);
    expect(await names()).toEqual(["No Equipment", "Sled  Row", "Sled Row"]);
});

test.each([
    ["a built-in", "squat"],
    ["a custom exercise", "SLED ROW"],
    ["another, apart from the spaces around it", "  Squat "],
])("a name that belongs to %s is refused", async (_, name) => {
    await syncBuiltIns(database, [squat]);
    await addExercise(database, sledRow);
    await addExercise(database, { ...plank, name: "Mine" });
    const before = storedRows();
    await expect(addExercise(database, { ...plank, name })).rejects.toThrow(NameTakenError);
    const { id } = await find("Mine");
    await expect(renameExercise(database, id, name)).rejects.toThrow(NameTakenError);
    expect(storedRows()).toEqual(before);
});

test.each(["", " \t\n"])("the empty name %j is refused", async (name) => {
    await addExercise(database, sledRow);
    const { id } = await find("Sled Row");
    await expect(addExercise(database, { ...plank, name })).rejects.toThrow(EmptyNameError);
    await expect(renameExercise(database, id, name)).rejects.toThrow(EmptyNameError);
    expect(await names()).toEqual(["Sled Row"]);
});

test("a renamed exercise keeps everything else, and its old name is free", async () => {
    await addExercise(database, sledRow);
    const { id } = await find("Sled Row");
    await saveDetails(database, id, details);
    await renameExercise(database, id, " Élan Row ");
    expect(await find("Élan Row")).toEqual({
        ...sledRow,
        ...details,
        id,
        name: "Élan Row",
        source: "custom",
    });
    await expect(addExercise(database, { ...plank, name: "élan row" })).rejects.toThrow(
        NameTakenError,
    );
    await addExercise(database, sledRow);
    expect(await names()).toHaveLength(2);
});

test("the case of an exercise's own name can change", async () => {
    await addExercise(database, sledRow);
    await renameExercise(database, (await find("Sled Row")).id, "sled row");
    expect(await names()).toEqual(["sled row"]);
});

test("a built-in can't be renamed or deleted", async () => {
    await syncBuiltIns(database, [squat]);
    const { id } = await find("Squat");
    await saveDetails(database, id, details);
    await expect(renameExercise(database, id, "Mine")).rejects.toThrow(BuiltInExerciseError);
    await expect(deleteExercise(database, id)).rejects.toThrow(BuiltInExerciseError);
    expect(await find("Squat")).toMatchObject({ ...squat, ...details });
});

test("deleting a custom exercise deletes its details, and nothing of the others", async () => {
    await syncBuiltIns(database, [squat]);
    await addExercise(database, sledRow);
    const kept = await find("Squat");
    const { id } = await find("Sled Row");
    for (const it of [kept.id, id]) await saveDetails(database, it, details);
    await deleteExercise(database, id);
    expect(await listExercises(database)).toEqual([{ ...kept, ...details }]);
    expect(storedDetails()).toMatchObject([{ exercise_id: kept.id }]);
});

test("a delete that fails keeps the details too", async () => {
    await addExercise(database, sledRow);
    const { id } = await find("Sled Row");
    await saveDetails(database, id, details);
    sqlite.exec(`CREATE TRIGGER stuck BEFORE DELETE ON exercises
        BEGIN SELECT RAISE(ABORT, 'disk error'); END`);
    await expect(deleteExercise(database, id)).rejects.toThrow();
    expect(await find("Sled Row")).toMatchObject(details);
});

test.each([squat.name, sledRow.name])("the details of %s can be set and cleared", async (name) => {
    await syncBuiltIns(database, [squat]);
    await addExercise(database, sledRow);
    const { id } = await find(name);
    await saveDetails(database, id, details);
    expect(await find(name)).toMatchObject(details);
    await saveDetails(database, id, { ...details, videoUrl: null });
    expect(await find(name)).toMatchObject({ ...details, videoUrl: null });
    await saveDetails(database, id, noDetails);
    expect(await find(name)).toMatchObject(noDetails);
});

test("spaces around details are dropped, and blank details are saved as none", async () => {
    await addExercise(database, sledRow);
    const { id } = await find("Sled Row");
    await saveDetails(database, id, { instructions: "  Brace first.\n", videoUrl: "  " });
    expect(await find("Sled Row")).toMatchObject({ instructions: "Brace first.", videoUrl: null });
});

test("details need their exercise", async () => {
    await expect(saveDetails(database, "missing", details)).rejects.toThrow();
    expect(storedDetails()).toEqual([]);
});
