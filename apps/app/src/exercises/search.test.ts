import { expect, test } from "vitest";
import type { Exercise } from "./exercise";
import { searchExercises } from "./search";

const exercise = (name: string, ...searchAliases: string[]): Exercise => ({
    id: name,
    name,
    defaultEquipment: null,
    primaryMuscles: [],
    secondaryMuscles: [],
    searchAliases,
    instructions: null,
    videoUrl: null,
    source: "built-in",
});

const exercises = [
    exercise("Triceps Pushdown", "Pressdown"),
    exercise("Leg Press"),
    exercise("Romanian Deadlift", "RDL"),
    exercise("Bench Press"),
    exercise("Press-Up Hold"),
    exercise("Pull-Up", "Chin Over Bar"),
    exercise("Overhead Hold", "OHP", "Military Press"),
    exercise("Suppressed Row"),
];

const search = (query: string) => searchExercises(exercises, query).map(({ name }) => name);

test("the start of a name comes first, then of a later word, then an alias, then any part", () => {
    expect(search("press")).toEqual([
        "Press-Up Hold",
        "Bench Press",
        "Leg Press",
        "Overhead Hold",
        "Triceps Pushdown",
        "Suppressed Row",
    ]);
});

test.each([
    ["RDL", ["Romanian Deadlift"]],
    ["military", ["Overhead Hold"]],
    ["bENCH p", ["Bench Press"]],
    ["  leg ", ["Leg Press"]],
    ["pull up", ["Pull-Up"]],
    ["pull - up", ["Pull-Up"]],
    ["pullup", ["Pull-Up"]],
    ["bench  press", ["Bench Press"]],
    ["legpress", ["Leg Press"]],
    ["up", ["Press-Up Hold", "Pull-Up", "Suppressed Row"]],
    ["kettlebell", []],
])("%j finds %j", (query, expected) => {
    expect(search(query)).toEqual(expected);
});

test("a name with two spaces between its words is found with one", () => {
    expect(searchExercises([exercise("Sled  Row")], "sled row")).toHaveLength(1);
});

test.each(["", "  "])("the empty query %j finds everything, in alphabetical order", (query) => {
    expect(search(query)).toEqual([
        "Bench Press",
        "Leg Press",
        "Overhead Hold",
        "Press-Up Hold",
        "Pull-Up",
        "Romanian Deadlift",
        "Suppressed Row",
        "Triceps Pushdown",
    ]);
});
