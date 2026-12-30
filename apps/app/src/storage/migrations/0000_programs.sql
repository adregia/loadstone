CREATE TABLE `programs` (
	`id` text PRIMARY KEY NOT NULL,
	`opened_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `saves` (
	`position` integer PRIMARY KEY NOT NULL,
	`id` text NOT NULL,
	`program_id` text NOT NULL,
	`hash` text NOT NULL,
	`saved_at` integer NOT NULL,
	`reason` text NOT NULL,
	FOREIGN KEY (`program_id`) REFERENCES `programs`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`hash`) REFERENCES `versions`(`hash`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `saves_id_unique` ON `saves` (`id`);--> statement-breakpoint
CREATE INDEX `saves_by_program` ON `saves` (`program_id`);--> statement-breakpoint
CREATE TABLE `versions` (
	`hash` text PRIMARY KEY NOT NULL,
	`text` blob NOT NULL
);
