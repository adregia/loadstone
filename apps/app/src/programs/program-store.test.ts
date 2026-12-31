import { DatabaseSync } from "node:sqlite";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { openDatabase } from "../storage/database";
import { connectTo } from "../storage/node-connection";
import { createProgramStore, type ProgramStore } from "./program-store";

let sqlite: DatabaseSync;
let store: ProgramStore;

beforeEach(async () => {
    vi.useFakeTimers({ now: 1000, toFake: ["Date", "setTimeout", "clearTimeout"] });
    vi.spyOn(console, "warn").mockReturnValue();
    sqlite = new DatabaseSync(":memory:");
    store = await openStore();
});

afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    sqlite.close();
});

async function openStore() {
    const opened = createProgramStore(() => openDatabase(connectTo(sqlite)));
    await opened.open();
    return opened;
}

function programs(of = store) {
    const state = of.state();
    if (state.status !== "ready") throw new Error(`The program store is ${state.status}.`);
    return state.programs;
}

const current = () => programs()[0];
const texts = (of?: ProgramStore) => programs(of).map(({ text }) => text);

const storedTexts = async () => texts(await openStore());

const saveCount = () => sqlite.prepare("SELECT count(*) AS count FROM saves").get()?.count;

function breakSaving() {
    sqlite.exec(`CREATE TRIGGER full BEFORE INSERT ON saves
        BEGIN SELECT RAISE(ABORT, 'disk full'); END`);
}

function repairSaving() {
    sqlite.exec("DROP TRIGGER full");
}

test("a new store is empty", () => {
    expect(store.state()).toEqual({ status: "ready", programs: [] });
});

test("a created program is current, and the next visit still has it", async () => {
    await store.create("one");
    await store.create("two");
    expect(texts()).toEqual(["two", "one"]);
    expect(current()?.save).toEqual({ status: "saved", at: 1000 });
    expect(programs(await openStore())).toEqual(programs());
});

test("switching makes a program current, and the next visit opens it", async () => {
    await store.create("one");
    await store.create("two");
    await store.create("three");
    const [, , one] = programs();
    if (!one) throw new Error("There should be three programs.");
    await store.switchTo(one.id);
    expect(texts()).toEqual(["one", "three", "two"]);
    expect(await storedTexts()).toEqual(["one", "three", "two"]);
});

test("a burst of edits shows at once and saves once, with the last text", async () => {
    await store.create("start");
    for (const text of ["a", "ab", "abc"]) {
        store.edit(text);
        expect(current()).toMatchObject({ text, save: { status: "saving" } });
        await vi.advanceTimersByTimeAsync(900);
    }
    expect(await storedTexts()).toEqual(["start"]);
    await vi.advanceTimersByTimeAsync(100);
    await store.flush();
    expect(current()).toMatchObject({ text: "abc", save: { status: "saved" } });
    expect(await storedTexts()).toEqual(["abc"]);
    expect(saveCount()).toBe(2);
});

test("an edit made during a save is saved too", async () => {
    await store.create("start");
    store.edit("first");
    const saving = store.flush();
    store.edit("second");
    await saving;
    expect(current()).toMatchObject({ text: "second", save: { status: "saving" } });
    await store.flush();
    expect(current()?.save.status).toBe("saved");
    expect(await storedTexts()).toEqual(["second"]);
});

test("going back to a text while it's being saved ends on that text", async () => {
    await store.create("start");
    store.edit("first");
    const saves = [store.flush()];
    store.edit("second");
    saves.push(store.flush());
    store.edit("first");
    await Promise.all(saves);
    await store.flush();
    expect(current()).toMatchObject({ text: "first", save: { status: "saved" } });
    expect(await storedTexts()).toEqual(["first"]);
});

test.each([
    ["creating a program", () => store.create("new"), ["new", "edited", "other"]],
    ["switching", () => store.switchTo(programs()[1]?.id ?? ""), ["other", "edited"]],
])("%s saves a pending edit first", async (_, action, expected) => {
    await store.create("other");
    await store.create("start");
    store.edit("edited");
    await action();
    expect(texts()).toEqual(expected);
    expect(programs().map(({ save }) => save.status)).toEqual(expected.map(() => "saved"));
    expect(await storedTexts()).toEqual(expected);
});

test("a failed save keeps the text, and the next edit tries again", async () => {
    await store.create("start");
    breakSaving();
    store.edit("edited");
    await store.flush();
    expect(current()).toMatchObject({ text: "edited", save: { status: "failed" } });
    expect(await storedTexts()).toEqual(["start"]);

    repairSaving();
    store.edit("edited again");
    expect(current()?.save.status).toBe("saving");
    await vi.advanceTimersByTimeAsync(1000);
    await store.flush();
    expect(current()?.save.status).toBe("saved");
    expect(await storedTexts()).toEqual(["edited again"]);
});

test("a program that didn't save is still there after switching away", async () => {
    await store.create("other");
    await store.create("start");
    breakSaving();
    store.edit("edited");
    await store.switchTo(programs()[1]?.id ?? "");
    expect(programs()).toMatchObject([
        { text: "other", save: { status: "saved" } },
        { text: "edited", save: { status: "failed" } },
    ]);
    repairSaving();
    await store.flush();
    expect(await storedTexts()).toEqual(["other", "edited"]);
});

test("a program that can't be created leaves the store as it was", async () => {
    await store.create("start");
    breakSaving();
    await expect(store.create("new")).rejects.toThrow();
    expect(texts()).toEqual(["start"]);
});

test("after a failure to open, the store isn't empty, and opening again works", async () => {
    await store.create("kept");
    const inUse = new Error("in use");
    const connect = vi.fn(() => openDatabase(connectTo(sqlite)));
    connect.mockRejectedValueOnce(inUse);
    const second = createProgramStore(connect);
    await second.open();
    expect(second.state()).toEqual({ status: "failed", error: inUse });

    const opening = second.open();
    expect(second.state()).toEqual({ status: "opening" });
    await opening;
    expect(texts(second)).toEqual(["kept"]);
});

test("opening twice connects once", async () => {
    const connect = vi.fn(() => openDatabase(connectTo(sqlite)));
    const second = createProgramStore(connect);
    await Promise.all([second.open(), second.open()]);
    await second.open();
    expect(connect).toHaveBeenCalledOnce();
});

test("opening again while it opens waits for the outcome", async () => {
    const inUse = new Error("in use");
    const connect = vi.fn(() => openDatabase(connectTo(sqlite)));
    connect.mockRejectedValueOnce(inUse);
    const second = createProgramStore(connect);
    void second.open();
    await second.open();
    expect(second.state()).toEqual({ status: "failed", error: inUse });

    void second.open();
    await second.open();
    expect(second.state().status).toBe("ready");
});

test("listeners hear about changes until they unsubscribe", async () => {
    const listener = vi.fn();
    const unsubscribe = store.subscribe(listener);
    await store.create("one");
    expect(listener).toHaveBeenCalled();
    unsubscribe();
    listener.mockClear();
    store.edit("two");
    expect(listener).not.toHaveBeenCalled();
});

test("deleting the current program opens the one before it", async () => {
    for (const text of ["one", "two", "three"]) await store.create(text);
    await store.remove(current()?.id ?? "");
    expect(texts()).toEqual(["two", "one"]);
    expect(await storedTexts()).toEqual(["two", "one"]);
});

test("a program deleted with an unsaved edit stays deleted", async () => {
    await store.create("start");
    store.edit("edited");
    const saving = store.flush();
    store.edit("edited again");
    await store.remove(current()?.id ?? "");
    await saving;
    await vi.advanceTimersByTimeAsync(1000);
    await store.flush();
    expect(texts()).toEqual([]);
    expect(await storedTexts()).toEqual([]);
});

test("a program that can't be deleted stays", async () => {
    await store.create("start");
    sqlite.exec(`CREATE TRIGGER stuck BEFORE DELETE ON programs
        BEGIN SELECT RAISE(ABORT, 'disk error'); END`);
    await expect(store.remove(current()?.id ?? "")).rejects.toThrow();
    expect(texts()).toEqual(["start"]);
    expect(await storedTexts()).toEqual(["start"]);
});

test("without a program, there's nothing to edit", () => {
    expect(() => {
        store.edit("lost");
    }).toThrow();
    expect(programs()).toEqual([]);
});

test("a store that isn't open refuses a new program", async () => {
    const closed = createProgramStore(() => openDatabase(connectTo(sqlite)));
    await expect(closed.create("lost")).rejects.toThrow();
    expect(closed.state()).toEqual({ status: "opening" });
    expect(await storedTexts()).toEqual([]);
});
