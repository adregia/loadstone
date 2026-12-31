import { expect, test } from "vitest";
import { equipmentNames, type Exercise } from "./exercise";
import { exerciseList } from "./exercise-list";

const plank: Exercise = {
    id: "1",
    name: "Plank",
    defaultEquipment: null,
    primaryMuscles: ["abs"],
    secondaryMuscles: [],
    searchAliases: ["Front Plank"],
    instructions: "Hold.",
    videoUrl: null,
    source: "built-in",
};

test("the list has only the names, their default equipment, and the known equipment", () => {
    const sledRow: Exercise = {
        ...plank,
        id: "2",
        name: "Sled Row",
        defaultEquipment: "Garage sled",
    };
    expect(exerciseList([plank, sledRow])).toEqual({
        exercises: [
            { name: "Plank", equipment: null },
            { name: "Sled Row", equipment: "Garage sled" },
        ],
        equipment: equipmentNames,
    });
});
