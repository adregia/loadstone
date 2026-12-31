import { DatabaseSync } from "node:sqlite";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { openDatabase } from "../storage/database";
import { connectTo } from "../storage/node-connection";
import { builtInExercises } from "./built-in-exercises";
import type { ExerciseDefinition } from "./exercise";
import { createExerciseStore, type ExerciseStore } from "./exercise-store";
import { NameTakenError } from "./saved-exercises";

let sqlite: DatabaseSync;
let store: ExerciseStore;

beforeEach(async () => {
    vi.spyOn(console, "warn").mockReturnValue();
    sqlite = new DatabaseSync(":memory:");
    store = await openStore();
});

afterEach(() => {
    vi.restoreAllMocks();
    sqlite.close();
});

const connect = () => openDatabase(connectTo(sqlite));

async function openStore() {
    const opened = createExerciseStore(connect);
    await opened.open();
    return opened;
}

const sledRow: ExerciseDefinition = {
    name: "Sled Row",
    defaultEquipment: "sled",
    primaryMuscles: ["upper back"],
    secondaryMuscles: [],
    searchAliases: [],
};

function exercises(of = store) {
    const state = of.state();
    if (state.status !== "ready") throw new Error(`The exercise store is ${state.status}.`);
    return state.exercises;
}

const find = (name: string, of?: ExerciseStore) => exercises(of).find((it) => it.name === name);

function idOf(name: string) {
    const exercise = find(name);
    if (!exercise) throw new Error(`There's no exercise named ${name}.`);
    return exercise.id;
}

test("a new store has the built-ins, and the next visit has the same ones", async () => {
    expect(exercises()).toHaveLength(builtInExercises.length);
    expect(find("Bench Press")).toMatchObject({ defaultEquipment: "barbell", source: "built-in" });
    expect(exercises(await openStore())).toEqual(exercises());
});

test("every change shows, and lasts until the next visit", async () => {
    const details = { instructions: "Pull with the elbows.", videoUrl: null };
    await store.add(sledRow);
    expect(find("Sled Row")).toMatchObject({ ...sledRow, source: "custom" });
    await store.saveDetails(idOf("Sled Row"), details);
    expect(find("Sled Row")).toMatchObject(details);
    await store.rename(idOf("Sled Row"), "Rope Row");
    expect(find("Sled Row")).toBeUndefined();
    expect(find("Rope Row")).toMatchObject(details);
    expect(exercises(await openStore())).toEqual(exercises());
    await store.remove(idOf("Rope Row"));
    expect(find("Rope Row")).toBeUndefined();
    expect(exercises(await openStore())).toEqual(exercises());
});

test("changes made together all show", async () => {
    await Promise.all(["One", "Two", "Three"].map((name) => store.add({ ...sledRow, name })));
    expect(["One", "Two", "Three"].map((name) => find(name)?.name)).toEqual([
        "One",
        "Two",
        "Three",
    ]);
});

test("a refused change reaches the caller and leaves the store as it was", async () => {
    const before = store.state();
    await expect(store.add({ ...sledRow, name: "bench press" })).rejects.toThrow(NameTakenError);
    expect(store.state()).toBe(before);
});

test("after a failure to open, the store isn't empty, and opening again works", async () => {
    await store.add(sledRow);
    const inUse = new Error("in use");
    const second = createExerciseStore(vi.fn(connect).mockRejectedValueOnce(inUse));
    await second.open();
    expect(second.state()).toEqual({ status: "failed", error: inUse });

    const opening = second.open();
    expect(second.state()).toEqual({ status: "opening" });
    await opening;
    expect(find("Sled Row", second)).toBeDefined();
});

test("opening twice connects once", async () => {
    const connectOnce = vi.fn(connect);
    const second = createExerciseStore(connectOnce);
    await Promise.all([second.open(), second.open()]);
    await second.open();
    expect(connectOnce).toHaveBeenCalledOnce();
});

test("listeners hear about changes until they unsubscribe", async () => {
    const listener = vi.fn();
    const unsubscribe = store.subscribe(listener);
    await store.add(sledRow);
    expect(listener).toHaveBeenCalled();
    unsubscribe();
    listener.mockClear();
    await store.remove(idOf("Sled Row"));
    expect(listener).not.toHaveBeenCalled();
});

test("a store that isn't open refuses a change", async () => {
    const closed = createExerciseStore(connect);
    await expect(closed.add(sledRow)).rejects.toThrow();
    expect(closed.state()).toEqual({ status: "opening" });
});
