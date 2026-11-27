-- Additive: IDs, existing password hashes and business history are preserved.
-- authVersion invalidates legacy JWTs: everyone signs in again after installation.
ALTER TABLE `users`
 ADD COLUMN `authVersion` INTEGER NOT NULL DEFAULT 1,
 ADD COLUMN `managementVersion` INTEGER NOT NULL DEFAULT 1,
 ADD COLUMN `mustChangePassword` BOOLEAN NOT NULL DEFAULT false;
CREATE TABLE `user_admin_events` (
 `id` VARCHAR(191) NOT NULL, `targetId` VARCHAR(191) NOT NULL, `actorId` VARCHAR(191) NOT NULL,
 `action` VARCHAR(191) NOT NULL, `version` INTEGER NOT NULL, `reason` TEXT NOT NULL, `payload` JSON NOT NULL,
 `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
 INDEX `user_admin_events_targetId_createdAt_idx` (`targetId`, `createdAt`), INDEX `user_admin_events_actorId_idx` (`actorId`), PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
ALTER TABLE `user_admin_events`
 ADD CONSTRAINT `user_admin_events_targetId_fkey` FOREIGN KEY (`targetId`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
 ADD CONSTRAINT `user_admin_events_actorId_fkey` FOREIGN KEY (`actorId`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
