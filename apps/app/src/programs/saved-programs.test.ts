import { DatabaseSync } from "node:sqlite";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { type Database, openDatabase } from "../storage/database";
import { connectTo } from "../storage/node-connection";
import {
    createProgram,
    deleteProgram,
    listPrograms,
    openProgram,
    saveProgram,
} from "./saved-programs";

let sqlite: DatabaseSync;
let database: Database;

beforeEach(async () => {
    vi.useFakeTimers({ now: 1000, toFake: ["Date"] });
    sqlite = new DatabaseSync(":memory:");
    database = await openDatabase(connectTo(sqlite));
});

afterEach(() => {
    vi.useRealTimers();
    sqlite.close();
});

const minutes = (count: number) => count * 60_000;

async function texts() {
    return (await listPrograms(database)).map(({ text }) => text);
}

const stored = (query: string) =>
    sqlite
        .prepare(query)
        .all()
        .map((row) => ({ ...row }));

const storedVersions = () =>
    stored("SELECT hash, CAST(text AS TEXT) AS text FROM versions ORDER BY text");

const history = (id: string) =>
    stored(`SELECT CAST(text AS TEXT) AS text, saved_at, reason FROM saves JOIN versions USING (hash)
        WHERE program_id = '${id}' ORDER BY position`);

test("a version is identified by the SHA-256 of its text", async () => {
    await createProgram(database, "abc");
    expect(storedVersions()).toEqual([
        { hash: "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad", text: "abc" },
    ]);
});

test("the hash is of the UTF-8 bytes", async () => {
    await createProgram(database, "é");
    expect(storedVersions()).toMatchObject([
        { hash: "4a99557e4033c3539de2eb65472017cad5f9557f7a0625a09f1c3f6e2ba69c4c" },
    ]);
});

test("saving keeps the history and its reasons, and the last text is current", async () => {
    const { id } = await createProgram(database, "one");
    vi.setSystemTime(2000);
    expect(await saveProgram(database, id, "two")).toBe(2000);
    expect(await listPrograms(database)).toEqual([{ id, text: "two", savedAt: 2000 }]);
    expect(history(id)).toEqual([
        { text: "one", saved_at: 1000, reason: "created" },
        { text: "two", saved_at: 2000, reason: "edit" },
    ]);
});

test("going back to an earlier text is a save of its own, and shares the version", async () => {
    const { id } = await createProgram(database, "one");
    vi.setSystemTime(2000);
    await saveProgram(database, id, "two");
    vi.setSystemTime(minutes(20));
    await saveProgram(database, id, "one");
    expect(await listPrograms(database)).toEqual([{ id, text: "one", savedAt: minutes(20) }]);
    expect(history(id)).toEqual([
        { text: "one", saved_at: 1000, reason: "created" },
        { text: "two", saved_at: 2000, reason: "edit" },
        { text: "one", saved_at: minutes(20), reason: "edit" },
    ]);
    expect(storedVersions()).toHaveLength(2);
});

test("saving the current text again adds nothing", async () => {
    const { id } = await createProgram(database, "one");
    vi.setSystemTime(2000);
    expect(await saveProgram(database, id, "one")).toBe(1000);
    expect(history(id)).toEqual([{ text: "one", saved_at: 1000, reason: "created" }]);
});

test.each([
    ["at the same moment", 1000],
    ["after the clock was set back", 10],
])("the last save is current, even %s", async (_, time) => {
    const { id } = await createProgram(database, "one");
    vi.setSystemTime(time);
    await saveProgram(database, id, "two");
    await saveProgram(database, id, "one");
    expect(await listPrograms(database)).toEqual([{ id, text: "one", savedAt: time }]);
});

async function editAt(id: string, edits: [minute: number, text: string][]) {
    for (const [minute, text] of edits) {
        vi.setSystemTime(minutes(minute));
        await saveProgram(database, id, text);
    }
}

const savedTexts = (id: string) => history(id).map(({ text }) => text);

test("edits made close together become one save, and leave no unused versions", async () => {
    const { id } = await createProgram(database, "start");
    await editAt(id, [
        [1, "a"],
        [2, "ab"],
        [3, "abc"],
    ]);
    expect(history(id)).toEqual([
        { text: "start", saved_at: 1000, reason: "created" },
        { text: "abc", saved_at: minutes(3), reason: "edit" },
    ]);
    expect(storedVersions()).toHaveLength(2);
    expect(await listPrograms(database)).toEqual([{ id, text: "abc", savedAt: minutes(3) }]);
});

test("a long series of edits leaves a checkpoint about every ten minutes", async () => {
    vi.setSystemTime(0);
    const { id } = await createProgram(database, "start");
    await editAt(
        id,
        Array.from({ length: 30 }, (_, index) => [index + 1, `minute ${String(index + 1)}`]),
    );
    expect(savedTexts(id)).toEqual(["start", "minute 9", "minute 18", "minute 27", "minute 30"]);
});

test("the text from before a series of edits is kept", async () => {
    const { id } = await createProgram(database, "start");
    await editAt(id, [
        [1, "yesterday"],
        [1440, "a"],
        [1441, "ab"],
        [1442, "abc"],
    ]);
    expect(savedTexts(id)).toEqual(["start", "yesterday", "a", "abc"]);
});

test("only an edit is replaced", async () => {
    const { id } = await createProgram(database, "start");
    await editAt(id, [[1, "not an edit"]]);
    sqlite.exec("UPDATE saves SET reason = 'other' WHERE reason = 'edit'");
    await editAt(id, [[2, "edit"]]);
    expect(savedTexts(id)).toEqual(["start", "not an edit", "edit"]);
});

test("a merged edit keeps the text if another program has it", async () => {
    const other = await createProgram(database, "shared");
    const { id } = await createProgram(database, "start");
    await editAt(id, [
        [1, "shared"],
        [2, "changed"],
    ]);
    expect(savedTexts(id)).toEqual(["start", "changed"]);
    expect(savedTexts(other.id)).toEqual(["shared"]);
});

test("checkpoints continue after the clock is set back", async () => {
    vi.setSystemTime(minutes(1000));
    const { id } = await createProgram(database, "start");
    await editAt(id, [
        [1, "a"],
        [2, "b"],
        [3, "c"],
        [12, "d"],
    ]);
    expect(savedTexts(id)).toEqual(["start", "a", "c", "d"]);
});

test("programs with the same text share its version, and change separately", async () => {
    const first = await createProgram(database, "same");
    const second = await createProgram(database, "same");
    expect(storedVersions()).toHaveLength(1);
    await saveProgram(database, first.id, "changed");
    expect(await listPrograms(database)).toMatchObject([
        { id: second.id, text: "same" },
        { id: first.id, text: "changed" },
    ]);
});

test("a save needs its program", async () => {
    // Node turns foreign keys on by itself, and expo-sqlite doesn't.
    const strict = new DatabaseSync(":memory:", { enableForeignKeyConstraints: false });
    const connected = await openDatabase(connectTo(strict));
    await expect(saveProgram(connected, "missing", "lost")).rejects.toThrow();
    strict.close();
});

test("every text comes back exactly as it was saved", async () => {
    const saved = ["", "\uFEFF# Week 1\r\n\r\n", "a\0b", "Força 力 🏋\n", " \n\t"];
    for (const text of saved) await createProgram(database, text);
    expect(await texts()).toEqual(saved.toReversed());
});

test("the program opened last comes first, even if the clock was set back", async () => {
    const first = await createProgram(database, "first");
    await createProgram(database, "second");
    expect(await texts()).toEqual(["second", "first"]);
    vi.setSystemTime(10);
    await openProgram(database, first.id);
    expect(await texts()).toEqual(["first", "second"]);
});

test("calls made together don't disturb each other", async () => {
    const { id } = await createProgram(database, "start");
    const names = Array.from({ length: 20 }, (_, index) => `program ${String(index)}`);
    const results = await Promise.all([
        ...names.map((name) => createProgram(database, name)),
        ...names.map((name) => saveProgram(database, id, name)),
        ...names.map(() => listPrograms(database)),
        openProgram(database, id),
    ]);
    expect(results).toHaveLength(61);
    expect(await texts()).toEqual(["program 19", ...names.toReversed()]);
});

test("saves end on the last text, even if an earlier one takes longer to hash", async () => {
    const { id } = await createProgram(database, "start");
    await Promise.all([
        saveProgram(database, id, "long".repeat(1_000_000)),
        saveProgram(database, id, "short"),
    ]);
    expect(await texts()).toEqual(["short"]);
});

test("a write that fails changes nothing, and later ones still work", async () => {
    const { id } = await createProgram(database, "kept");
    sqlite.exec(`CREATE TRIGGER full BEFORE INSERT ON saves
        BEGIN SELECT RAISE(ABORT, 'disk full'); END`);
    await expect(saveProgram(database, id, "lost")).rejects.toThrow();
    expect(storedVersions()).toMatchObject([{ text: "kept" }]);
    sqlite.exec("DROP TRIGGER full");
    await saveProgram(database, id, "changed");
    expect(await texts()).toEqual(["changed"]);
});

test("opening the database again keeps the programs", async () => {
    await createProgram(database, "kept");
    database = await openDatabase(connectTo(sqlite));
    expect(await texts()).toEqual(["kept"]);
});

test("deleting a program deletes its history, and nothing of the others", async () => {
    const kept = await createProgram(database, "shared");
    const { id } = await createProgram(database, "shared");
    await saveProgram(database, id, "its own");
    await deleteProgram(database, id);
    expect(await listPrograms(database)).toEqual([kept]);
    expect(history(id)).toEqual([]);
    expect(storedVersions()).toMatchObject([{ text: "shared" }]);
});
