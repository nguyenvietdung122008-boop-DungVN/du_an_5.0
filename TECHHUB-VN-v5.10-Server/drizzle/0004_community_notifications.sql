CREATE TABLE `notifications` (
	`recipient` text NOT NULL,
	`comment` text NOT NULL,
	`kind` text NOT NULL,
	`created_at` text NOT NULL,
	`read_at` text,
	PRIMARY KEY(`recipient`, `comment`),
	FOREIGN KEY (`recipient`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`comment`) REFERENCES `comments`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `notifications_recipient_time` ON `notifications` (`recipient`,`created_at`,`comment`);--> statement-breakpoint
CREATE INDEX `notifications_recipient_read` ON `notifications` (`recipient`,`read_at`);