import { useSyncExternalStore } from "react";
import { AppState } from "react-native";
import { sharedDeviceDatabase } from "../storage/device-database";
import { createProgramStore, type ProgramStoreState } from "./program-store";

export const programStore = createProgramStore(sharedDeviceDatabase);

export function startProgramStore() {
    void programStore.open();
    const subscription = AppState.addEventListener("change", (next) => {
        if (next !== "active") void programStore.flush();
    });
    return () => {
        subscription.remove();
    };
}

const opening: ProgramStoreState = { status: "opening" };

export function useProgramStore(): ProgramStoreState {
    // Prerendered HTML shows the store opening, so hydration has to start from that too.
    return useSyncExternalStore(programStore.subscribe, programStore.state, () => opening);
}
