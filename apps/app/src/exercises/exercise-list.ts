import { equipmentNames, type Exercise } from "./exercise";

interface WorkloadExerciseList {
    exercises: readonly (string | { name: string; equipment: string | null })[];
    equipment?: readonly string[];
}

export function exerciseList(exercises: readonly Exercise[]): WorkloadExerciseList {
    return {
        exercises: exercises.map(({ name, defaultEquipment }) => ({
            name,
            equipment: defaultEquipment,
        })),
        equipment: equipmentNames,
    };
}
