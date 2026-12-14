ALTER TABLE `columns` ADD `is_done` integer DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE `columns` ADD `auto_check_checklist` integer DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE `columns` ADD `archive_after_days` integer;