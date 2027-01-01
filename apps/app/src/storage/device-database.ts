import { openDatabaseAsync } from "expo-sqlite";
import { type Database, openDatabase } from "./database";

let opened: Promise<Database> | undefined;

export function sharedDeviceDatabase(): Promise<Database> {
    opened ??= connect().catch((error: unknown) => {
        opened = undefined;
        throw error;
    });
    return opened;
}

async function connect(): Promise<Database> {
    const connection = await openDatabaseAsync("loadstone.db");
    // On the Web, only the asynchronous API works without cross-origin isolation headers.
    const opening = openDatabase(async (query, params) => {
        const statement = await connection.prepareAsync(query);
        try {
            const result = await statement.executeForRawResultAsync(params);
            return { rows: await result.getAllAsync() };
        } finally {
            await statement.finalizeAsync();
        }
    });
    try {
        return await opening;
    } catch (error) {
        // Why it didn't open matters more than whether it closed.
        await connection.closeAsync().catch(() => undefined);
        throw error;
    }
}
