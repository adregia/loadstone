export const equipmentNames = [
    "barbell",
    "dumbbell",
    "kettlebell",
    "machine",
    "cable",
    "bodyweight",
    "band",
    "smith machine",
    "ez bar",
    "trap bar",
    "safety bar",
    "landmine",
    "plate",
    "medicine ball",
    "sandbag",
    "sled",
] as const;

export type BuiltInEquipment = (typeof equipmentNames)[number];

export const muscles = [
    "abductors",
    "abs",
    "adductors",
    "biceps",
    "calves",
    "chest",
    "forearms",
    "front delts",
    "glutes",
    "hamstrings",
    "hip flexors",
    "lats",
    "lower back",
    "neck",
    "obliques",
    "quads",
    "rear delts",
    "rotator cuff",
    "side delts",
    "traps",
    "triceps",
    "upper back",
] as const;

export type Muscle = (typeof muscles)[number];

export interface ExerciseDefinition {
    readonly name: string;
    readonly defaultEquipment: string | null;
    readonly primaryMuscles: readonly Muscle[];
    readonly secondaryMuscles: readonly Muscle[];
    readonly searchAliases: readonly string[];
}

export interface UserExerciseDetails {
    readonly instructions: string | null;
    readonly videoUrl: string | null;
}

export interface Exercise extends ExerciseDefinition, UserExerciseDetails {
    readonly id: string;
    readonly source: "built-in" | "custom";
}

/** Folds case as Workload does when it looks up a name. Spaces inside the name count. */
export function toNameKey(name: string): string {
    return name.toLowerCase();
}
