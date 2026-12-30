import { DatabaseSync } from "node:sqlite";
import { beforeEach, expect, test } from "vitest";
import { NewerDatabaseError, openDatabase } from "./database";
import { connectTo } from "./node-connection";

let sqlite: DatabaseSync;

beforeEach(() => {
    sqlite = new DatabaseSync(":memory:");
});

const contents = (of = sqlite) => of.prepare("SELECT sql FROM sqlite_schema ORDER BY name").all();
const pragma = (name: string) => sqlite.prepare(`PRAGMA ${name}`).get()?.[name];

test("a migration that fails partway starts over the next time", async () => {
    const query = connectTo(sqlite);
    let creations = 0;
    await expect(
        openDatabase((statement, params, method) => {
            if (statement.includes("CREATE TABLE") && ++creations === 2) throw new Error("stopped");
            return query(statement, params, method);
        }),
    ).rejects.toThrow();
    expect(contents()).toEqual([]);

    await openDatabase(query);
    const uninterrupted = new DatabaseSync(":memory:");
    await openDatabase(connectTo(uninterrupted));
    expect(contents()).toEqual(contents(uninterrupted));
});

test("foreign keys are off during migrations, which may rebuild tables, and on afterward", async () => {
    const query = connectTo(sqlite);
    const during = new Set<unknown>();
    await openDatabase((statement, params, method) => {
        if (statement.includes("CREATE TABLE")) during.add(pragma("foreign_keys"));
        return query(statement, params, method);
    });
    expect([...during]).toEqual([0]);
    expect(pragma("foreign_keys")).toBe(1);
});

test("a database from a newer app is refused and left alone", async () => {
    await openDatabase(connectTo(sqlite));
    sqlite.exec("PRAGMA user_version = 99");
    const before = contents();
    await expect(openDatabase(connectTo(sqlite))).rejects.toThrow(NewerDatabaseError);
    expect(pragma("user_version")).toBe(99);
    expect(contents()).toEqual(before);
});
