import type { Database } from "./database";

export type OpeningState = { status: "opening" } | { status: "failed"; error: unknown };

export function createOpening(
    load: () => Promise<Database>,
    setState: (state: OpeningState) => void,
) {
    let opened: Promise<Database> | undefined;

    async function open(): Promise<void> {
        if (opened) {
            await opened.catch(() => undefined);
            return;
        }
        setState({ status: "opening" });
        opened = load();
        try {
            await opened;
        } catch (error) {
            opened = undefined;
            console.warn("The store didn't open.", error);
            setState({ status: "failed", error });
        }
    }

    async function database(): Promise<Database> {
        if (!opened) throw new Error("The store isn't open.");
        return opened;
    }

    return { open, database };
}
