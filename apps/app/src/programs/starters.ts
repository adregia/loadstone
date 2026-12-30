interface Starter {
    title: string;
    description: string;
    text: string;
}

export const starters: readonly Starter[] = [
    {
        title: "Blank program",
        description: "Start with an empty program.",
        text: "",
    },
    {
        title: "Four-Day Strength Block",
        description: "Barbell progression with RPE targets & linear increments.",
        text: `---
title: Four-Day Strength Block
---
// Three weeks of building, then a lighter week. Change the starting weights to suit you.
# Week 1

## Lower A
Squat, barbell[1-3] / 3x5 @8 / 80kg 180s / warmup: 1x5 50%, 1x3 75% / progress: lp(2.5kg)
Romanian Deadlift, barbell[1-3] / 3x8 @7.5 / 70kg 120s / progress: dp(2.5kg, 8, 10)
Standing Calf Raise, machine[1-3] / 3x12 @8 / 40kg 60s

## Upper A
Bench Press, barbell[1-3] / 3x5 @8 / 60kg 180s / warmup: 1x5 50%, 1x3 75% / progress: lp(2.5kg)
Bent Over Row, barbell[1-3] / 3x8 @8 / 50kg 120s / progress: dp(2.5kg, 8, 10)
Lateral Raise, dumbbell[1-3] / 3x15 @8 / 6kg 60s

## Lower B
Deadlift, barbell[1-3] / 3x4 @8 / 100kg 180s / warmup: 1x5 50%, 1x3 75% / progress: lp(5kg)
Front Squat, barbell[1-3] / 3x6 @7.5 / 55kg 150s / progress: lp(2.5kg)
Leg Curl, machine[1-3] / 3x12 @8 / 30kg 60s

## Upper B
Overhead Press, barbell[1-3] / 3x5 @8 / 40kg 150s / warmup: 1x5 50%, 1x3 75% / progress: lp(1.25kg)
Lat Pulldown, cable[1-3] / 3x10 @8 / 45kg 90s / progress: dp(2.5kg, 10, 12)
Incline Bench Press, dumbbell[1-3] / 3x10 @8 / 18kg 90s

# Week 2
## Lower A
## Upper A
## Lower B
## Upper B

# Week 3
## Lower A
## Upper A
## Lower B
## Upper B

// Deload: two short days. Every set should feel easy.
# Week 4

## Lower
Squat, barbell / 2x5 @6 / 65kg 120s / progress: none
Romanian Deadlift, barbell / 2x8 @6 / 55kg 90s / progress: none

## Upper
Bench Press, barbell / 2x5 @6 / 47.5kg 120s / progress: none
Bent Over Row, barbell / 2x8 @6 / 40kg 90s / progress: none
`,
    },
    {
        title: "Upper / Lower Hypertrophy",
        description: "4-day split focused on volume accumulation.",
        text: `---
title: Upper / Lower Hypertrophy
---
// Add reps until every set reaches the top of its range, then add weight.
# Week 1

## Upper A
Bench Press, barbell[1-4] / 4x8 @8 / 55kg 120s / progress: dp(2.5kg, 8, 12)
Seated Row, cable[1-4] / 4x10 @8 / 45kg 90s / progress: dp(2.5kg, 10, 15)
Lateral Raise, dumbbell[1-4] / 3x15 @9 / 6kg 60s / superset: Arms and Shoulders
Triceps Pushdown, cable[1-4] / 3x12 @9 / 20kg 60s / superset: Arms and Shoulders

## Lower A
Squat, barbell[1-4] / 4x8 @8 / 70kg 150s / progress: dp(2.5kg, 8, 10)
Leg Curl, machine[1-4] / 4x10 @8 / 30kg 90s / progress: dp(2.5kg, 10, 15)
Standing Calf Raise, machine[1-4] / 4x12 @9 / 40kg 60s

## Upper B
Incline Bench Press, dumbbell[1-4] / 4x10 @8 / 18kg 90s / progress: dp(2kg, 10, 12)
Lat Pulldown, cable[1-4] / 4x10 @8 / 45kg 90s / progress: dp(2.5kg, 10, 12)
Face Pull, cable[1-4] / 3x15 @8 / 15kg 60s / superset: Arms and Back
Biceps Curl, dumbbell[1-4] / 3x12 @9 / 10kg 60s / superset: Arms and Back

## Lower B
Romanian Deadlift, barbell[1-4] / 4x8 @8 / 70kg 120s / progress: dp(2.5kg, 8, 12)
Leg Press, machine[1-4] / 4x12 @8 / 100kg 120s / progress: dp(5kg, 12, 15)
Leg Extension, machine[1-4] / 3x15 @9 / 30kg 60s

# Week 2
## Upper A
## Lower A
## Upper B
## Lower B

# Week 3
## Upper A
## Lower A
## Upper B
## Lower B

# Week 4
## Upper A
## Lower A
## Upper B
## Lower B
`,
    },
];
