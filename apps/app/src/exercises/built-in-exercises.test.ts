import { expect, test } from "vitest";
import { loadLanguage } from "../language/language";
import { builtInExercises } from "./built-in-exercises";
import { equipmentNames, muscles, toNameKey } from "./exercise";
import { exerciseList } from "./exercise-list";

const released = [
    "Squat, barbell",
    "Front Squat, barbell",
    "Box Squat, barbell",
    "Pause Squat, barbell",
    "Overhead Squat, barbell",
    "Zercher Squat, barbell",
    "Goblet Squat, dumbbell",
    "Hack Squat, machine",
    "Belt Squat, machine",
    "Split Squat, dumbbell",
    "Bulgarian Split Squat, dumbbell",
    "Pistol Squat, bodyweight",
    "Sissy Squat, bodyweight",
    "Jump Squat, bodyweight",
    "Lunge, dumbbell",
    "Reverse Lunge, dumbbell",
    "Walking Lunge, dumbbell",
    "Lateral Lunge, dumbbell",
    "Step-Up, dumbbell",
    "Leg Press, machine",
    "Single-Leg Press, machine",
    "Leg Extension, machine",
    "Deadlift, barbell",
    "Sumo Deadlift, barbell",
    "Romanian Deadlift, barbell",
    "Single-Leg Romanian Deadlift, dumbbell",
    "Stiff-Leg Deadlift, barbell",
    "Deficit Deadlift, barbell",
    "Pause Deadlift, barbell",
    "Rack Pull, barbell",
    "Good Morning, barbell",
    "Pull-Through, cable",
    "Kettlebell Swing, kettlebell",
    "Back Extension, bodyweight",
    "Reverse Hyperextension, machine",
    "Hip Thrust, barbell",
    "Glute Bridge, bodyweight",
    "Glute Kickback, cable",
    "Leg Curl, machine",
    "Lying Leg Curl, machine",
    "Seated Leg Curl, machine",
    "Nordic Curl, bodyweight",
    "Glute-Ham Raise, bodyweight",
    "Hip Abduction, machine",
    "Hip Adduction, machine",
    "Lateral Walk, band",
    "Copenhagen Plank, bodyweight",
    "Standing Calf Raise, machine",
    "Seated Calf Raise, machine",
    "Single-Leg Calf Raise, dumbbell",
    "Calf Press, machine",
    "Bench Press, barbell",
    "Incline Bench Press, barbell",
    "Decline Bench Press, barbell",
    "Pause Bench Press, barbell",
    "Floor Press, barbell",
    "Chest Press, machine",
    "Push-Up, bodyweight",
    "Incline Push-Up, bodyweight",
    "Decline Push-Up, bodyweight",
    "Dip, bodyweight",
    "Ring Dip, bodyweight",
    "Assisted Dip, machine",
    "Chest Fly, dumbbell",
    "Incline Chest Fly, dumbbell",
    "Pec Deck, machine",
    "Cable Crossover, cable",
    "Pullover, dumbbell",
    "Overhead Press, barbell",
    "Seated Overhead Press, barbell",
    "Shoulder Press, dumbbell",
    "Arnold Press, dumbbell",
    "Push Press, barbell",
    "Z Press, barbell",
    "Landmine Press, landmine",
    "Pike Push-Up, bodyweight",
    "Handstand Push-Up, bodyweight",
    "Lateral Raise, dumbbell",
    "Front Raise, dumbbell",
    "Rear Delt Fly, dumbbell",
    "Reverse Pec Deck, machine",
    "Face Pull, cable",
    "Upright Row, barbell",
    "External Rotation, cable",
    "Bent Over Row, barbell",
    "Pendlay Row, barbell",
    "Single-Arm Row, dumbbell",
    "Chest-Supported Row, dumbbell",
    "T-Bar Row, machine",
    "Seated Row, cable",
    "Inverted Row, bodyweight",
    "Pull-Up, bodyweight",
    "Chin-Up, bodyweight",
    "Neutral-Grip Pull-Up, bodyweight",
    "Assisted Pull-Up, machine",
    "Muscle-Up, bodyweight",
    "Lat Pulldown, cable",
    "Close-Grip Lat Pulldown, cable",
    "Straight-Arm Pulldown, cable",
    "Shrug, barbell",
    "Biceps Curl, dumbbell",
    "Hammer Curl, dumbbell",
    "Incline Curl, dumbbell",
    "Preacher Curl, ez bar",
    "Concentration Curl, dumbbell",
    "Spider Curl, ez bar",
    "Reverse Curl, ez bar",
    "Close-Grip Bench Press, barbell",
    "Diamond Push-Up, bodyweight",
    "Bench Dip, bodyweight",
    "Triceps Pushdown, cable",
    "Overhead Triceps Extension, cable",
    "Skull Crusher, ez bar",
    "Triceps Kickback, dumbbell",
    "Wrist Curl, dumbbell",
    "Dead Hang, bodyweight",
    "Farmer's Carry, dumbbell",
    "Suitcase Carry, kettlebell",
    "Plank, bodyweight",
    "Side Plank, bodyweight",
    "Crunch, bodyweight",
    "Cable Crunch, cable",
    "Reverse Crunch, bodyweight",
    "Bicycle Crunch, bodyweight",
    "Sit-Up, bodyweight",
    "V-Up, bodyweight",
    "Hanging Leg Raise, bodyweight",
    "Hanging Knee Raise, bodyweight",
    "Lying Leg Raise, bodyweight",
    "Toes-to-Bar, bodyweight",
    "Ab Wheel Rollout",
    "Hollow Hold, bodyweight",
    "Dead Bug, bodyweight",
    "Russian Twist, plate",
    "Woodchop, cable",
    "Pallof Press, cable",
    "Side Bend, dumbbell",
    "Neck Curl, plate",
    "Neck Extension, plate",
    "Clean, barbell",
    "Power Clean, barbell",
    "Hang Clean, barbell",
    "Clean and Jerk, barbell",
    "Push Jerk, barbell",
    "Snatch, barbell",
    "High Pull, barbell",
    "Thruster, barbell",
    "Turkish Get-Up, kettlebell",
    "Box Jump, bodyweight",
    "Burpee, bodyweight",
    "Mountain Climber, bodyweight",
    "Medicine Ball Slam, medicine ball",
    "Wall Ball, medicine ball",
    "Sandbag Carry, sandbag",
    "Sled Push, sled",
    "Sled Drag, sled",
];

const known = { equipment: new Set<string>(equipmentNames), muscles: new Set<string>(muscles) };

test("every built-in has a name of its own, whatever the case", () => {
    const names = builtInExercises.map(({ name }) => toNameKey(name));
    expect(names.filter((name, index) => names.indexOf(name) !== index)).toEqual([]);
});

test("every built-in uses known equipment and muscles, and trains each muscle once", () => {
    for (const { name, defaultEquipment, primaryMuscles, secondaryMuscles } of builtInExercises) {
        const trained = [...primaryMuscles, ...secondaryMuscles];
        expect(defaultEquipment === null || known.equipment.has(defaultEquipment), name).toBe(true);
        expect(
            trained.filter((muscle) => !known.muscles.has(muscle)),
            name,
        ).toEqual([]);
        expect(primaryMuscles, name).not.toEqual([]);
        expect(new Set(trained).size, name).toBe(trained.length);
    }
});

test("a released built-in keeps its name and default equipment, because programs use both", () => {
    const current = builtInExercises.map(({ name, defaultEquipment }) =>
        defaultEquipment === null ? name : `${name}, ${defaultEquipment}`,
    );
    expect(
        released.filter((exercise) => !current.includes(exercise)),
        "Undo the change. Programs already name these exercises.",
    ).toEqual([]);
    expect(
        current.filter((exercise) => !released.includes(exercise)),
        "Add these to the end of `released`.",
    ).toEqual([]);
});

test("a program can write the name of every built-in, and gets its default equipment", async () => {
    const { resolve } = await loadLanguage();
    const lines = builtInExercises.map(({ name }) => `${name} / 1x1`);
    const { resolved, errors } = resolve(
        ["# Week", "## Day", ...lines].join("\n"),
        exerciseList(builtInExercises),
    );
    expect(errors).toEqual([]);
    // `Press: Squat` would be a labeled `Squat`, and `#Squat` a heading, both without an error.
    expect(resolved?.weeks[0]?.days[0]?.exercises.map(({ exercise }) => exercise)).toEqual(
        builtInExercises.map(({ name, defaultEquipment }) => ({
            label: null,
            names: [toNameKey(name)],
            equipment: [defaultEquipment],
        })),
    );
});
