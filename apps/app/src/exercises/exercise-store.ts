import type { Database } from "../storage/database";
import { createOpening, type OpeningState } from "../storage/opening";
import { builtInExercises } from "./built-in-exercises";
import type { Exercise, ExerciseDefinition, UserExerciseDetails } from "./exercise";
import {
    addExercise,
    deleteExercise,
    listExercises,
    renameExercise,
    saveDetails,
    syncBuiltIns,
} from "./saved-exercises";

type ExerciseStoreState = OpeningState | { status: "ready"; exercises: readonly Exercise[] };

export type ExerciseStore = ReturnType<typeof createExerciseStore>;

export function createExerciseStore(connect: () => Promise<Database>) {
    let state: ExerciseStoreState = { status: "opening" };
    const listeners = new Set<() => void>();
    const { open, database } = createOpening(load, setState);

    function setState(next: ExerciseStoreState) {
        state = next;
        for (const listener of listeners) listener();
    }

    async function refresh(database: Database) {
        setState({ status: "ready", exercises: await listExercises(database) });
    }

    async function load() {
        const database = await connect();
        await syncBuiltIns(database, builtInExercises);
        await refresh(database);
        return database;
    }

    async function change<Args extends unknown[]>(
        write: (database: Database, ...args: Args) => Promise<void>,
        ...args: Args
    ): Promise<void> {
        const opened = await database();
        await write(opened, ...args);
        await refresh(opened);
    }

    return {
        state: () => state,
        subscribe: (listener: () => void) => {
            listeners.add(listener);
            return () => {
                listeners.delete(listener);
            };
        },
        open,
        add: (definition: ExerciseDefinition) => change(addExercise, definition),
        rename: (id: string, name: string) => change(renameExercise, id, name),
        remove: (id: string) => change(deleteExercise, id),
        saveDetails: (id: string, details: UserExerciseDetails) => change(saveDetails, id, details),
    };
}
