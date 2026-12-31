import { sharedDeviceDatabase } from "../storage/device-database";
import { createExerciseStore } from "./exercise-store";

const exerciseStore = createExerciseStore(sharedDeviceDatabase);

export function startExerciseStore() {
    void exerciseStore.open();
}
