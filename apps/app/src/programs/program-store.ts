import type { Database } from "../storage/database";
import {
    createProgram,
    deleteProgram,
    listPrograms,
    openProgram,
    type SavedProgram,
    saveProgram,
} from "./saved-programs";

export type SaveStatus =
    { status: "saved"; at: number } | { status: "saving" } | { status: "failed" };

export interface Program {
    readonly id: string;
    readonly text: string;
    readonly save: SaveStatus;
}

export type ProgramStoreState =
    | { status: "opening" }
    | { status: "failed"; error: unknown }
    | { status: "ready"; programs: Programs };

export type Programs = readonly Program[];

export type ProgramStore = ReturnType<typeof createProgramStore>;

const autosaveDelay = 1000;

export function createProgramStore(connect: () => Promise<Database>) {
    let state: ProgramStoreState = { status: "opening" };
    let opened: Promise<Database> | undefined;
    let autosave: ReturnType<typeof setTimeout> | undefined;
    const listeners = new Set<() => void>();

    function setState(next: ProgramStoreState) {
        state = next;
        for (const listener of listeners) listener();
    }

    function currentPrograms(): Programs {
        return state.status === "ready" ? state.programs : [];
    }

    function setPrograms(programs: Programs) {
        setState({ status: "ready", programs });
    }

    async function load() {
        const database = await connect();
        setPrograms((await listPrograms(database)).map(fromSaved));
        return database;
    }

    async function open(): Promise<void> {
        if (opened) return;
        setState({ status: "opening" });
        opened = load();
        try {
            await opened;
        } catch (error) {
            opened = undefined;
            console.warn("The program store didn't open.", error);
            setState({ status: "failed", error });
        }
    }

    async function database(): Promise<Database> {
        if (!opened) throw new Error("The program store isn't open.");
        return opened;
    }

    function edit(text: string) {
        const [current, ...others] = currentPrograms();
        if (!current) throw new Error("There's no program to edit.");
        setPrograms([{ ...current, text, save: { status: "saving" } }, ...others]);
        clearTimeout(autosave);
        autosave = setTimeout(() => void flush(), autosaveDelay);
    }

    async function flush(): Promise<void> {
        clearTimeout(autosave);
        const unsaved = currentPrograms().filter(({ save }) => save.status !== "saved");
        await Promise.all(unsaved.map(trySave));
    }

    async function trySave(program: Program) {
        let save: SaveStatus;
        try {
            const at = await saveProgram(await database(), program.id, program.text);
            save = { status: "saved", at };
        } catch (error) {
            console.warn("The program didn't save.", error);
            save = { status: "failed" };
        }
        setPrograms(currentPrograms().map((it) => (it === program ? { ...program, save } : it)));
    }

    async function create(text: string): Promise<void> {
        await flush();
        const saved = await createProgram(await database(), text);
        setPrograms([fromSaved(saved), ...currentPrograms()]);
    }

    async function switchTo(id: string): Promise<void> {
        await flush();
        await openProgram(await database(), id);
        const isNext = (program: Program) => program.id === id;
        const programs = currentPrograms();
        setPrograms([
            ...programs.filter(isNext),
            ...programs.filter((program) => !isNext(program)),
        ]);
    }

    async function remove(id: string): Promise<void> {
        await deleteProgram(await database(), id);
        setPrograms(currentPrograms().filter((program) => program.id !== id));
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
        edit,
        flush,
        create,
        switchTo,
        remove,
    };
}

function fromSaved({ id, text, savedAt }: SavedProgram): Program {
    return { id, text, save: { status: "saved", at: savedAt } };
}
