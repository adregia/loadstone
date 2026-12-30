/// <reference types="node" />
import type { DatabaseSync, SQLInputValue } from "node:sqlite";
import type { RemoteCallback } from "drizzle-orm/sqlite-proxy";

export function connectTo(sqlite: DatabaseSync): RemoteCallback {
    return async (query, params: SQLInputValue[]) => {
        const statement = sqlite.prepare(query);
        statement.setReturnArrays(true);
        // With arrays on, each row is an array of values, which the types don't say.
        const rows = statement.all(...params) as unknown as unknown[][];
        // expo-sqlite corrupts these on the Web, and Node doesn't.
        if ([params, ...rows].flat().some((value) => ArrayBuffer.isView(value))) {
            throw new TypeError("A BLOB crossed the connection.");
        }
        await new Promise(setImmediate);
        return { rows };
    };
}
