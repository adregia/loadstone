import { afterEach, beforeEach, expect, test, vi } from "vitest";

// The expected results are the ones in the README of `workload-uniffi`.
const text = "# Deload 🏔\n## Legs\nStep Up / 1x12 20kg / progress: lp(2.5kg)\n";
const exercises = {
    exercises: ["Sled Drag", { name: "Step Up", equipment: "dumbbell" }],
    equipment: ["vest"],
};

let loadLanguage: typeof import("./language").loadLanguage;

beforeEach(async () => {
    vi.resetModules();
    ({ loadLanguage } = await import("./language"));
});

afterEach(() => {
    vi.restoreAllMocks();
});

test("parse returns the program as written", async () => {
    const { parse } = await loadLanguage();
    const { program, errors } = parse(text);
    expect(errors).toEqual([]);
    expect(program.weeks[0]?.days[0]?.entries[0]?.headerText).toBe("Step Up ");
});

test("resolve returns an error for each name that isn't in the exercise list", async () => {
    const { resolve } = await loadLanguage();
    const { errors } = resolve("# Deload\n## Legs\nStep Up, sandbag | Sled Drag / 2x12\n", {
        exercises: ["Step Up"],
    });
    expect(errors.map(({ code, found }) => ({ code, found }))).toEqual([
        { code: "resolve.known-equipment", found: "sandbag" },
        { code: "resolve.known-exercise", found: "Sled Drag" },
    ]);
});

test("format lays out the program", async () => {
    const { format } = await loadLanguage();
    expect(format("#Deload\n\n\n##Legs\n  Step Up/3x12 20kg")).toEqual({
        text: "# Deload\n\n## Legs\nStep Up / 3x12 20kg\n",
        errors: [],
    });
});

test("writeBack writes a completed workout into the program", async () => {
    const { resolve, writeBack } = await loadLanguage();
    const stepUp = resolve(text, exercises).resolved?.weeks[0]?.days[0]?.exercises[0];
    if (!stepUp) throw new Error("The program has no exercise.");
    const sets = [{ variation: 1, set: 1, reps: 12, weight: null, rpe: null }];
    const workout = { week: 1, day: 1, exercises: [{ exercise: stepUp.exercise, sets }] };
    expect(writeBack(text, exercises, workout)).toEqual({
        text: "# Deload 🏔\n## Legs\nStep Up / 1x12 22.5kg / progress: lp(2.5kg)\n",
        edits: [{ before: { start: 35, end: 39 }, after: { start: 35, end: 41 } }],
        errors: [],
    });
});

test("callers share one download, whether they ask during it or after it", async () => {
    const fetch = vi.spyOn(globalThis, "fetch");
    const first = loadLanguage();
    expect(loadLanguage()).toBe(first);
    await first;
    expect(loadLanguage()).toBe(first);
    expect(fetch).toHaveBeenCalledOnce();
});

test("a failed download reaches every caller, and the next call tries again", async () => {
    const offline = new TypeError("Failed to fetch");
    vi.spyOn(globalThis, "fetch").mockRejectedValueOnce(offline);
    const results = await Promise.allSettled([loadLanguage(), loadLanguage()]);
    expect(results).toEqual([
        { status: "rejected", reason: offline },
        { status: "rejected", reason: offline },
    ]);

    const { parse } = await loadLanguage();
    expect(parse(text).errors).toEqual([]);
});
