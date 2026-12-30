import { sql } from "drizzle-orm";
import { drizzle, type RemoteCallback, type SqliteRemoteDatabase } from "drizzle-orm/sqlite-proxy";
import generated from "./migrations/migrations";

export type Transaction = Parameters<Parameters<SqliteRemoteDatabase["transaction"]>[0]>[0];

export interface Database {
    /**
     * The only way to the tables. A connection has one transaction at a time, and any query sent
     * meanwhile would join it, so each call waits for the one before.
     */
    transact: <Result>(work: (tx: Transaction) => Promise<Result>) => Promise<Result>;
}

export class NewerDatabaseError extends Error {}

/**
 * Opens the tables on a connection, creating or updating them first if needed. `query`
 * returns every row whatever the method, so Drizzle's `get` doesn't work here.
 */
export async function openDatabase(query: RemoteCallback): Promise<Database> {
    const connection = drizzle(query);
    // SQLite ignores this inside a transaction. A migration that rebuilds a table needs it off.
    await connection.run("PRAGMA foreign_keys = OFF");
    let last: Promise<unknown> = Promise.resolve();
    const database: Database = {
        transact(work) {
            const result = last.then(() => connection.transaction(work));
            last = result.catch(() => undefined);
            return result;
        },
    };
    await migrate(database);
    await connection.run("PRAGMA foreign_keys = ON");
    return database;
}

const migrations = Object.values(generated.migrations).map((file) =>
    file.split("--> statement-breakpoint"),
);

async function migrate({ transact }: Database) {
    const [row] = await transact((tx) => tx.values<[number]>(sql`PRAGMA user_version`));
    const version = row?.[0] ?? 0;
    if (version > migrations.length) {
        throw new NewerDatabaseError("A newer version of the app wrote this database.");
    }
    for (const [index, statements] of migrations.entries()) {
        if (index < version) continue;
        await transact(async (tx) => {
            for (const statement of statements) await tx.run(statement);
            await tx.run(`PRAGMA user_version = ${String(index + 1)}`);
        });
    }
}
