import type { ExerciseList } from "../language/language";
import { equipmentNames, type ExerciseDefinition } from "./exercise";

export function exerciseList(exercises: readonly ExerciseDefinition[]): ExerciseList {
    return {
        exercises: exercises.map(({ name, defaultEquipment }) => ({
            name,
            equipment: defaultEquipment,
        })),
        equipment: equipmentNames,
    };
}
