-- Existing user IDs, creators, reports and stock balances are unchanged.
INSERT INTO `roles` (`id`, `code`, `name`, `displayName`, `createdAt`, `updatedAt`)
SELECT UUID(), 'SP', 'Sales person', 'Sales person', CURRENT_TIMESTAMP(3), CURRENT_TIMESTAMP(3)
WHERE NOT EXISTS (SELECT 1 FROM `roles` WHERE `code` = 'SP');
ALTER TABLE `sales_reports` ADD COLUMN `assignedToId` VARCHAR(191) NULL,
 ADD INDEX `sales_reports_assignedToId_status_idx` (`assignedToId`, `status`),
 ADD CONSTRAINT `sales_reports_assignedToId_fkey` FOREIGN KEY (`assignedToId`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
-- sales_days is retained as a calendar grouping, not a one-report-per-day gate.
-- Its legacy activeReportId pointer is retained for compatibility and no longer used.
