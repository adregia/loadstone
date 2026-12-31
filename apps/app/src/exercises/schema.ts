import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import type { Muscle } from "./exercise";

export const exercises = sqliteTable("exercises", {
    id: text().primaryKey(),
    name: text().notNull(),
    nameKey: text("name_key").notNull().unique(),
    defaultEquipment: text("default_equipment"),
    primaryMuscles: text("primary_muscles", { mode: "json" }).$type<readonly Muscle[]>().notNull(),
    secondaryMuscles: text("secondary_muscles", { mode: "json" })
        .$type<readonly Muscle[]>()
        .notNull(),
    searchAliases: text("search_aliases", { mode: "json" }).$type<readonly string[]>().notNull(),
    source: text({ enum: ["built-in", "custom"] }).notNull(),
    createdAt: integer("created_at").notNull(),
});

export const userExerciseDetails = sqliteTable("user_exercise_details", {
    exerciseId: text("exercise_id")
        .primaryKey()
        .references(() => exercises.id),
    instructions: text(),
    videoUrl: text("video_url"),
});
