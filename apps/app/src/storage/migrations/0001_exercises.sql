CREATE TABLE `exercises` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`name_key` text NOT NULL,
	`default_equipment` text,
	`primary_muscles` text NOT NULL,
	`secondary_muscles` text NOT NULL,
	`search_aliases` text NOT NULL,
	`source` text NOT NULL,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `exercises_name_key_unique` ON `exercises` (`name_key`);--> statement-breakpoint
CREATE TABLE `user_exercise_details` (
	`exercise_id` text PRIMARY KEY NOT NULL,
	`instructions` text,
	`video_url` text,
	FOREIGN KEY (`exercise_id`) REFERENCES `exercises`(`id`) ON UPDATE no action ON DELETE no action
);
