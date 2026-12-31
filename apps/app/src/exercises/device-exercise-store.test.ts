import { DatabaseSync } from "node:sqlite";
import { afterAll, expect, test, vi } from "vitest";
import { openDatabase } from "../storage/database";
import { connectTo } from "../storage/node-connection";
import { startExerciseStore } from "./device-exercise-store";
import { listExercises } from "./saved-exercises";

const sqlite = new DatabaseSync(":memory:");
const database = openDatabase(connectTo(sqlite));

async function untilTheStoreIsIdle() {
    const { transact } = await database;
    await transact(() => Promise.resolve());
}

afterAll(async () => {
    await untilTheStoreIsIdle();
    sqlite.close();
});

vi.mock("../storage/device-database", () => ({ sharedDeviceDatabase: () => database }));

test("starting the store puts the built-ins in the device's database", async () => {
    expect(await listExercises(await database)).toEqual([]);
    startExerciseStore();
    await vi.waitFor(async () => {
        expect(await listExercises(await database)).toContainEqual(
            expect.objectContaining({ name: "Bench Press", source: "built-in" }),
        );
    });
});
