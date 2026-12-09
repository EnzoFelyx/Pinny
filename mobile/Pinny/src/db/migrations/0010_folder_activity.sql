ALTER TABLE `folders` ADD `activity_at` text;
--> statement-breakpoint
-- As pastas que já existem começam com a última alteração delas.
UPDATE `folders` SET `activity_at` = `updated_at`;
--> statement-breakpoint
CREATE TRIGGER `boards_insert_folder_activity` AFTER INSERT ON `boards` BEGIN UPDATE `folders` SET `activity_at` = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE `id` = NEW.folder_id; END;
--> statement-breakpoint
CREATE TRIGGER `boards_update_folder_activity` AFTER UPDATE ON `boards` BEGIN UPDATE `folders` SET `activity_at` = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE `id` = NEW.folder_id; END;
--> statement-breakpoint
CREATE TRIGGER `boards_delete_folder_activity` AFTER DELETE ON `boards` BEGIN UPDATE `folders` SET `activity_at` = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE `id` = OLD.folder_id; END;
--> statement-breakpoint
CREATE TRIGGER `columns_insert_folder_activity` AFTER INSERT ON `columns` BEGIN UPDATE `folders` SET `activity_at` = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE `id` = (SELECT folder_id FROM boards WHERE id = NEW.board_id); END;
--> statement-breakpoint
CREATE TRIGGER `columns_update_folder_activity` AFTER UPDATE ON `columns` BEGIN UPDATE `folders` SET `activity_at` = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE `id` = (SELECT folder_id FROM boards WHERE id = NEW.board_id); END;
--> statement-breakpoint
CREATE TRIGGER `columns_delete_folder_activity` AFTER DELETE ON `columns` BEGIN UPDATE `folders` SET `activity_at` = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE `id` = (SELECT folder_id FROM boards WHERE id = OLD.board_id); END;
--> statement-breakpoint
CREATE TRIGGER `cards_insert_folder_activity` AFTER INSERT ON `cards` BEGIN UPDATE `folders` SET `activity_at` = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE `id` = (SELECT b.folder_id FROM columns c JOIN boards b ON b.id = c.board_id WHERE c.id = NEW.column_id); END;
--> statement-breakpoint
CREATE TRIGGER `cards_update_folder_activity` AFTER UPDATE ON `cards` BEGIN UPDATE `folders` SET `activity_at` = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE `id` = (SELECT b.folder_id FROM columns c JOIN boards b ON b.id = c.board_id WHERE c.id = NEW.column_id); END;
--> statement-breakpoint
CREATE TRIGGER `cards_delete_folder_activity` AFTER DELETE ON `cards` BEGIN UPDATE `folders` SET `activity_at` = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE `id` = (SELECT b.folder_id FROM columns c JOIN boards b ON b.id = c.board_id WHERE c.id = OLD.column_id); END;
--> statement-breakpoint
CREATE TRIGGER `checklist_items_insert_folder_activity` AFTER INSERT ON `checklist_items` BEGIN UPDATE `folders` SET `activity_at` = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE `id` = (SELECT b.folder_id FROM cards k JOIN columns c ON c.id = k.column_id JOIN boards b ON b.id = c.board_id WHERE k.id = NEW.card_id); END;
--> statement-breakpoint
CREATE TRIGGER `checklist_items_update_folder_activity` AFTER UPDATE ON `checklist_items` BEGIN UPDATE `folders` SET `activity_at` = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE `id` = (SELECT b.folder_id FROM cards k JOIN columns c ON c.id = k.column_id JOIN boards b ON b.id = c.board_id WHERE k.id = NEW.card_id); END;
--> statement-breakpoint
CREATE TRIGGER `checklist_items_delete_folder_activity` AFTER DELETE ON `checklist_items` BEGIN UPDATE `folders` SET `activity_at` = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE `id` = (SELECT b.folder_id FROM cards k JOIN columns c ON c.id = k.column_id JOIN boards b ON b.id = c.board_id WHERE k.id = OLD.card_id); END;
--> statement-breakpoint
CREATE TRIGGER `attachments_insert_folder_activity` AFTER INSERT ON `attachments` BEGIN UPDATE `folders` SET `activity_at` = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE `id` = (SELECT b.folder_id FROM cards k JOIN columns c ON c.id = k.column_id JOIN boards b ON b.id = c.board_id WHERE k.id = NEW.card_id); END;
--> statement-breakpoint
CREATE TRIGGER `attachments_update_folder_activity` AFTER UPDATE ON `attachments` BEGIN UPDATE `folders` SET `activity_at` = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE `id` = (SELECT b.folder_id FROM cards k JOIN columns c ON c.id = k.column_id JOIN boards b ON b.id = c.board_id WHERE k.id = NEW.card_id); END;
--> statement-breakpoint
CREATE TRIGGER `attachments_delete_folder_activity` AFTER DELETE ON `attachments` BEGIN UPDATE `folders` SET `activity_at` = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE `id` = (SELECT b.folder_id FROM cards k JOIN columns c ON c.id = k.column_id JOIN boards b ON b.id = c.board_id WHERE k.id = OLD.card_id); END;
--> statement-breakpoint
CREATE TRIGGER `card_labels_insert_folder_activity` AFTER INSERT ON `card_labels` BEGIN UPDATE `folders` SET `activity_at` = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE `id` = (SELECT b.folder_id FROM cards k JOIN columns c ON c.id = k.column_id JOIN boards b ON b.id = c.board_id WHERE k.id = NEW.card_id); END;
--> statement-breakpoint
CREATE TRIGGER `card_labels_delete_folder_activity` AFTER DELETE ON `card_labels` BEGIN UPDATE `folders` SET `activity_at` = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE `id` = (SELECT b.folder_id FROM cards k JOIN columns c ON c.id = k.column_id JOIN boards b ON b.id = c.board_id WHERE k.id = OLD.card_id); END;
