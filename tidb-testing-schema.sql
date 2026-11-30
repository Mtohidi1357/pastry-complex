-- CreateTable
CREATE TABLE `branches` (
    `id` VARCHAR(191) NOT NULL,
    `code` VARCHAR(191) NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `type` ENUM('SALES', 'BAKERY') NOT NULL,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,
    `displayName` VARCHAR(191) NOT NULL,

    UNIQUE INDEX `branches_code_key`(`code`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `roles` (
    `id` VARCHAR(191) NOT NULL,
    `code` VARCHAR(191) NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `description` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,
    `displayName` VARCHAR(191) NOT NULL,

    UNIQUE INDEX `roles_code_key`(`code`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `users` (
    `trackingNumber` INTEGER NOT NULL AUTO_INCREMENT,
    `id` VARCHAR(191) NOT NULL,
    `username` VARCHAR(191) NOT NULL,
    `passwordHash` VARCHAR(191) NOT NULL,
    `firstName` VARCHAR(191) NOT NULL,
    `lastName` VARCHAR(191) NOT NULL,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `branchId` VARCHAR(191) NOT NULL,
    `roleId` VARCHAR(191) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,
    `authVersion` INTEGER NOT NULL DEFAULT 1,
    `managementVersion` INTEGER NOT NULL DEFAULT 1,
    `mustChangePassword` BOOLEAN NOT NULL DEFAULT false,

    UNIQUE INDEX `users_trackingNumber_key`(`trackingNumber`),
    UNIQUE INDEX `users_username_key`(`username`),
    INDEX `users_branchId_idx`(`branchId`),
    INDEX `users_roleId_idx`(`roleId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `product_categories` (
    `id` VARCHAR(191) NOT NULL,
    `code` VARCHAR(191) NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `description` VARCHAR(191) NULL,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,
    `displayOrder` INTEGER NOT NULL DEFAULT 0,
    `displayName` VARCHAR(191) NOT NULL,

    UNIQUE INDEX `product_categories_code_key`(`code`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `products` (
    `id` VARCHAR(191) NOT NULL,
    `code` VARCHAR(191) NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `categoryId` VARCHAR(191) NOT NULL,
    `unit` ENUM('PCS', 'KG', 'GR', 'LITER', 'BOX') NOT NULL,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,
    `displayName` VARCHAR(191) NOT NULL,
    `barcode` VARCHAR(191) NULL,
    `notes` VARCHAR(191) NULL,
    `productionOrder` INTEGER NOT NULL DEFAULT 0,
    `sortOrder` INTEGER NOT NULL DEFAULT 0,
    `catalogVersion` INTEGER NOT NULL DEFAULT 1,

    UNIQUE INDEX `products_code_key`(`code`),
    UNIQUE INDEX `products_barcode_key`(`barcode`),
    INDEX `products_categoryId_idx`(`categoryId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `daily_requests` (
    `trackingNumber` INTEGER NOT NULL AUTO_INCREMENT,
    `id` VARCHAR(191) NOT NULL,
    `businessDate` DATETIME(3) NOT NULL,
    `status` ENUM('DRAFT', 'INVENTORY_SUBMITTED', 'MANAGER_SUBMITTED', 'WORKSHOP_PROCESSING', 'COMPLETED', 'CLOSED', 'CANCELLED') NOT NULL DEFAULT 'DRAFT',
    `branchId` VARCHAR(191) NOT NULL,
    `createdById` VARCHAR(191) NOT NULL,
    `submittedAt` DATETIME(3) NULL,
    `approvedAt` DATETIME(3) NULL,
    `completedAt` DATETIME(3) NULL,
    `reportedAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,
    `assignedToId` VARCHAR(191) NULL,
    `lastActionAt` DATETIME(3) NULL,
    `deletedAt` DATETIME(3) NULL,
    `deletedById` VARCHAR(191) NULL,
    `cancelledAt` DATETIME(3) NULL,

    UNIQUE INDEX `daily_requests_trackingNumber_key`(`trackingNumber`),
    INDEX `daily_requests_branchId_businessDate_idx`(`branchId`, `businessDate`),
    INDEX `daily_requests_status_idx`(`status`),
    INDEX `daily_requests_businessDate_idx`(`businessDate`),
    INDEX `daily_requests_assignedToId_fkey`(`assignedToId`),
    INDEX `daily_requests_createdById_fkey`(`createdById`),
    INDEX `daily_requests_deletedById_fkey`(`deletedById`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `request_edit_lease` (
    `dailyRequestId` VARCHAR(191) NOT NULL,
    `ownerId` VARCHAR(191) NOT NULL,
    `token` VARCHAR(191) NOT NULL,
    `expiresAt` DATETIME(3) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `request_edit_lease_token_key`(`token`),
    INDEX `request_edit_lease_expiresAt_idx`(`expiresAt`),
    PRIMARY KEY (`dailyRequestId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `daily_request_lines` (
    `id` VARCHAR(191) NOT NULL,
    `dailyRequestId` VARCHAR(191) NOT NULL,
    `productId` VARCHAR(191) NOT NULL,
    `previousBalance` INTEGER NOT NULL,
    `currentBalance` INTEGER NOT NULL,
    `reportTime` DATETIME(3) NULL,
    `requestedQty` INTEGER NULL,
    `producedQty` INTEGER NULL,
    `receivedQty` INTEGER NULL,
    `managerNote` VARCHAR(191) NULL,
    `workshopNote` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `daily_request_lines_productId_idx`(`productId`),
    UNIQUE INDEX `daily_request_lines_dailyRequestId_productId_key`(`dailyRequestId`, `productId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `workflow_history` (
    `id` VARCHAR(191) NOT NULL,
    `dailyRequestId` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `fromStatus` ENUM('DRAFT', 'INVENTORY_SUBMITTED', 'MANAGER_SUBMITTED', 'WORKSHOP_PROCESSING', 'COMPLETED', 'CLOSED', 'CANCELLED') NULL,
    `toStatus` ENUM('DRAFT', 'INVENTORY_SUBMITTED', 'MANAGER_SUBMITTED', 'WORKSHOP_PROCESSING', 'COMPLETED', 'CLOSED', 'CANCELLED') NOT NULL,
    `note` VARCHAR(191) NULL,
    `action` VARCHAR(191) NOT NULL,
    `changedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `workflow_history_dailyRequestId_idx`(`dailyRequestId`),
    INDEX `workflow_history_userId_idx`(`userId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `stock_receipts` (
    `trackingNumber` INTEGER NOT NULL AUTO_INCREMENT,
    `id` VARCHAR(191) NOT NULL,
    `clientRequestId` VARCHAR(191) NOT NULL,
    `createHash` CHAR(64) NOT NULL,
    `branchId` VARCHAR(191) NOT NULL,
    `businessDate` DATETIME(3) NOT NULL,
    `sourceType` VARCHAR(191) NOT NULL DEFAULT 'MANUAL_RECEIPT',
    `status` ENUM('DRAFT', 'CONFIRMED', 'REVERSED') NOT NULL DEFAULT 'DRAFT',
    `version` INTEGER NOT NULL DEFAULT 1,
    `note` TEXT NULL,
    `createdById` VARCHAR(191) NOT NULL,
    `confirmedById` VARCHAR(191) NULL,
    `reversedById` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,
    `confirmedAt` DATETIME(3) NULL,
    `reversedAt` DATETIME(3) NULL,
    `reversalReason` TEXT NULL,
    `sourceRequestId` VARCHAR(191) NULL,

    UNIQUE INDEX `stock_receipts_trackingNumber_key`(`trackingNumber`),
    UNIQUE INDEX `stock_receipts_clientRequestId_key`(`clientRequestId`),
    UNIQUE INDEX `stock_receipts_sourceRequestId_key`(`sourceRequestId`),
    INDEX `stock_receipts_branchId_businessDate_idx`(`branchId`, `businessDate`),
    INDEX `stock_receipts_createdById_idx`(`createdById`),
    INDEX `stock_receipts_confirmedById_idx`(`confirmedById`),
    INDEX `stock_receipts_reversedById_idx`(`reversedById`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `stock_receipt_lines` (
    `id` VARCHAR(191) NOT NULL,
    `receiptId` VARCHAR(191) NOT NULL,
    `productId` VARCHAR(191) NOT NULL,
    `quantity` DECIMAL(18, 3) NOT NULL,

    INDEX `stock_receipt_lines_productId_idx`(`productId`),
    UNIQUE INDEX `stock_receipt_lines_receiptId_productId_key`(`receiptId`, `productId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `branch_stock_balances` (
    `branchId` VARCHAR(191) NOT NULL,
    `productId` VARCHAR(191) NOT NULL,
    `quantity` DECIMAL(18, 3) NOT NULL DEFAULT 0,
    `updatedAt` DATETIME(3) NOT NULL,
    `revision` INTEGER NOT NULL DEFAULT 0,

    INDEX `branch_stock_balances_productId_idx`(`productId`),
    PRIMARY KEY (`branchId`, `productId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `stock_movements` (
    `id` VARCHAR(191) NOT NULL,
    `branchId` VARCHAR(191) NOT NULL,
    `productId` VARCHAR(191) NOT NULL,
    `receiptId` VARCHAR(191) NULL,
    `sourceKey` VARCHAR(191) NOT NULL,
    `kind` ENUM('RECEIPT', 'RECEIPT_REVERSAL', 'OPENING_BALANCE', 'COUNT_ADJUSTMENT', 'WASTE', 'WASTE_REVERSAL', 'PRODUCTION', 'PRODUCTION_REVERSAL', 'DISPATCH', 'DELIVERY_RECEIVING', 'DISPATCH_RETURN', 'RETURN_DISPATCH', 'RETURN_RECEIVING', 'RETURN_RESTORE', 'SALE', 'SALE_REVERSAL') NOT NULL,
    `quantityDelta` DECIMAL(18, 3) NOT NULL,
    `businessDate` DATETIME(3) NOT NULL,
    `actorId` VARCHAR(191) NOT NULL,
    `postedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `reason` TEXT NULL,
    `originalMovementId` VARCHAR(191) NULL,
    `countId` VARCHAR(191) NULL,
    `wasteId` VARCHAR(191) NULL,
    `workshopReceiptId` VARCHAR(191) NULL,
    `deliveryId` VARCHAR(191) NULL,
    `returnId` VARCHAR(191) NULL,
    `salesReportId` VARCHAR(191) NULL,

    UNIQUE INDEX `stock_movements_sourceKey_key`(`sourceKey`),
    UNIQUE INDEX `stock_movements_originalMovementId_key`(`originalMovementId`),
    INDEX `stock_movements_branchId_productId_postedAt_idx`(`branchId`, `productId`, `postedAt`),
    INDEX `stock_movements_productId_idx`(`productId`),
    INDEX `stock_movements_receiptId_idx`(`receiptId`),
    INDEX `stock_movements_actorId_idx`(`actorId`),
    INDEX `stock_movements_countId_idx`(`countId`),
    INDEX `stock_movements_wasteId_idx`(`wasteId`),
    INDEX `stock_movements_workshopReceiptId_idx`(`workshopReceiptId`),
    INDEX `stock_movements_deliveryId_idx`(`deliveryId`),
    INDEX `stock_movements_returnId_idx`(`returnId`),
    INDEX `stock_movements_salesReportId_idx`(`salesReportId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `stock_counts` (
    `trackingNumber` INTEGER NOT NULL AUTO_INCREMENT,
    `id` VARCHAR(191) NOT NULL,
    `clientRequestId` VARCHAR(191) NOT NULL,
    `branchId` VARCHAR(191) NOT NULL,
    `kind` ENUM('OPENING', 'COUNT') NOT NULL,
    `status` ENUM('DRAFT', 'SUBMITTED', 'APPROVED') NOT NULL DEFAULT 'DRAFT',
    `businessDate` DATETIME(3) NOT NULL,
    `version` INTEGER NOT NULL DEFAULT 1,
    `note` TEXT NULL,
    `approvalReason` TEXT NULL,
    `createdById` VARCHAR(191) NOT NULL,
    `approvedById` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,
    `submittedAt` DATETIME(3) NULL,
    `approvedAt` DATETIME(3) NULL,

    UNIQUE INDEX `stock_counts_trackingNumber_key`(`trackingNumber`),
    UNIQUE INDEX `stock_counts_clientRequestId_key`(`clientRequestId`),
    INDEX `stock_counts_branchId_createdAt_idx`(`branchId`, `createdAt`),
    INDEX `stock_counts_createdById_idx`(`createdById`),
    INDEX `stock_counts_approvedById_idx`(`approvedById`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `stock_count_lines` (
    `id` VARCHAR(191) NOT NULL,
    `countId` VARCHAR(191) NOT NULL,
    `productId` VARCHAR(191) NOT NULL,
    `expectedQuantity` DECIMAL(18, 3) NOT NULL,
    `countedQuantity` DECIMAL(18, 3) NULL,
    `snapshotRevision` INTEGER NOT NULL,

    INDEX `stock_count_lines_productId_idx`(`productId`),
    UNIQUE INDEX `stock_count_lines_countId_productId_key`(`countId`, `productId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `stock_count_events` (
    `id` VARCHAR(191) NOT NULL,
    `countId` VARCHAR(191) NOT NULL,
    `actorId` VARCHAR(191) NOT NULL,
    `action` VARCHAR(191) NOT NULL,
    `note` TEXT NULL,
    `version` INTEGER NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `stock_count_events_countId_createdAt_idx`(`countId`, `createdAt`),
    INDEX `stock_count_events_actorId_idx`(`actorId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `product_images` (
    `productId` VARCHAR(191) NOT NULL,
    `data` MEDIUMBLOB NOT NULL,
    `mime` VARCHAR(32) NOT NULL,
    `updatedById` VARCHAR(191) NOT NULL,
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `product_images_updatedById_idx`(`updatedById`),
    PRIMARY KEY (`productId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `catalog_events` (
    `id` VARCHAR(191) NOT NULL,
    `productId` VARCHAR(191) NULL,
    `categoryId` VARCHAR(191) NULL,
    `actorId` VARCHAR(191) NOT NULL,
    `action` VARCHAR(191) NOT NULL,
    `message` TEXT NOT NULL,
    `payload` JSON NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `catalog_events_productId_createdAt_idx`(`productId`, `createdAt`),
    INDEX `catalog_events_categoryId_idx`(`categoryId`),
    INDEX `catalog_events_actorId_idx`(`actorId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `waste_cases` (
    `id` VARCHAR(191) NOT NULL,
    `trackingNumber` INTEGER NOT NULL AUTO_INCREMENT,
    `clientRequestId` VARCHAR(191) NOT NULL,
    `createHash` CHAR(64) NOT NULL,
    `branchId` VARCHAR(191) NOT NULL,
    `businessDate` DATETIME(3) NOT NULL,
    `status` ENUM('DRAFT', 'SUBMITTED', 'APPROVED', 'REVERSED', 'CANCELLED') NOT NULL DEFAULT 'DRAFT',
    `version` INTEGER NOT NULL DEFAULT 1,
    `note` TEXT NOT NULL,
    `createdById` VARCHAR(191) NOT NULL,
    `approvedById` VARCHAR(191) NULL,
    `reversedById` VARCHAR(191) NULL,
    `approvalReason` TEXT NULL,
    `reversalReason` TEXT NULL,
    `submittedAt` DATETIME(3) NULL,
    `approvedAt` DATETIME(3) NULL,
    `reversedAt` DATETIME(3) NULL,
    `cancelledAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `waste_cases_trackingNumber_key`(`trackingNumber`),
    UNIQUE INDEX `waste_cases_clientRequestId_key`(`clientRequestId`),
    INDEX `waste_cases_branchId_createdAt_idx`(`branchId`, `createdAt`),
    INDEX `waste_cases_createdById_idx`(`createdById`),
    INDEX `waste_cases_approvedById_idx`(`approvedById`),
    INDEX `waste_cases_reversedById_idx`(`reversedById`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `waste_case_lines` (
    `id` VARCHAR(191) NOT NULL,
    `wasteId` VARCHAR(191) NOT NULL,
    `productId` VARCHAR(191) NOT NULL,
    `quantity` DECIMAL(18, 3) NOT NULL,
    `reason` ENUM('EXPIRED', 'DAMAGED', 'SPOILED', 'OTHER') NOT NULL,
    `note` TEXT NULL,

    INDEX `waste_case_lines_productId_idx`(`productId`),
    UNIQUE INDEX `waste_case_lines_wasteId_productId_key`(`wasteId`, `productId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `waste_case_events` (
    `id` VARCHAR(191) NOT NULL,
    `wasteId` VARCHAR(191) NOT NULL,
    `actorId` VARCHAR(191) NOT NULL,
    `action` VARCHAR(191) NOT NULL,
    `version` INTEGER NOT NULL,
    `note` TEXT NULL,
    `payload` JSON NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `waste_case_events_wasteId_createdAt_idx`(`wasteId`, `createdAt`),
    INDEX `waste_case_events_actorId_idx`(`actorId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `workshop_receipts` (
    `id` VARCHAR(191) NOT NULL,
    `trackingNumber` INTEGER NOT NULL AUTO_INCREMENT,
    `clientRequestId` VARCHAR(191) NOT NULL,
    `createHash` CHAR(64) NOT NULL,
    `branchId` VARCHAR(191) NOT NULL,
    `businessDate` DATETIME(3) NOT NULL,
    `sourceType` ENUM('MANUAL_PRODUCTION', 'REQUEST_PRODUCTION', 'OPENING_STOCK') NOT NULL,
    `sourceRequestId` VARCHAR(191) NULL,
    `status` ENUM('DRAFT', 'POSTED', 'REVERSED', 'CANCELLED') NOT NULL DEFAULT 'DRAFT',
    `version` INTEGER NOT NULL DEFAULT 1,
    `note` TEXT NOT NULL,
    `createdById` VARCHAR(191) NOT NULL,
    `postedById` VARCHAR(191) NULL,
    `reversedById` VARCHAR(191) NULL,
    `postedAt` DATETIME(3) NULL,
    `reversedAt` DATETIME(3) NULL,
    `cancelledAt` DATETIME(3) NULL,
    `reversalReason` TEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `workshop_receipts_trackingNumber_key`(`trackingNumber`),
    UNIQUE INDEX `workshop_receipts_clientRequestId_key`(`clientRequestId`),
    UNIQUE INDEX `workshop_receipts_sourceRequestId_key`(`sourceRequestId`),
    INDEX `workshop_receipts_branchId_createdAt_idx`(`branchId`, `createdAt`),
    INDEX `workshop_receipts_createdById_idx`(`createdById`),
    INDEX `workshop_receipts_postedById_idx`(`postedById`),
    INDEX `workshop_receipts_reversedById_idx`(`reversedById`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `workshop_receipt_lines` (
    `id` VARCHAR(191) NOT NULL,
    `receiptId` VARCHAR(191) NOT NULL,
    `productId` VARCHAR(191) NOT NULL,
    `quantity` DECIMAL(18, 3) NOT NULL,

    INDEX `workshop_receipt_lines_productId_idx`(`productId`),
    UNIQUE INDEX `workshop_receipt_lines_receiptId_productId_key`(`receiptId`, `productId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `workshop_receipt_events` (
    `id` VARCHAR(191) NOT NULL,
    `receiptId` VARCHAR(191) NOT NULL,
    `actorId` VARCHAR(191) NOT NULL,
    `action` VARCHAR(191) NOT NULL,
    `version` INTEGER NOT NULL,
    `note` TEXT NULL,
    `payload` JSON NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `workshop_receipt_events_receiptId_createdAt_idx`(`receiptId`, `createdAt`),
    INDEX `workshop_receipt_events_actorId_idx`(`actorId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `workshop_deliveries` (
    `id` VARCHAR(191) NOT NULL,
    `trackingNumber` INTEGER NOT NULL AUTO_INCREMENT,
    `clientRequestId` VARCHAR(191) NOT NULL,
    `createHash` CHAR(64) NOT NULL,
    `sourceBranchId` VARCHAR(191) NOT NULL,
    `destinationBranchId` VARCHAR(191) NOT NULL,
    `sourceRequestId` VARCHAR(191) NULL,
    `businessDate` DATETIME(3) NOT NULL,
    `status` ENUM('DRAFT', 'DISPATCHED', 'RECEIVED', 'RETURNED', 'RESOLVED', 'CANCELLED') NOT NULL DEFAULT 'DRAFT',
    `version` INTEGER NOT NULL DEFAULT 1,
    `note` TEXT NOT NULL,
    `createdById` VARCHAR(191) NOT NULL,
    `dispatchedById` VARCHAR(191) NULL,
    `dispatchedAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `workshop_deliveries_trackingNumber_key`(`trackingNumber`),
    UNIQUE INDEX `workshop_deliveries_clientRequestId_key`(`clientRequestId`),
    UNIQUE INDEX `workshop_deliveries_sourceRequestId_key`(`sourceRequestId`),
    INDEX `workshop_deliveries_sourceBranchId_status_createdAt_idx`(`sourceBranchId`, `status`, `createdAt`),
    INDEX `workshop_deliveries_destinationBranchId_status_createdAt_idx`(`destinationBranchId`, `status`, `createdAt`),
    INDEX `workshop_deliveries_createdById_idx`(`createdById`),
    INDEX `workshop_deliveries_dispatchedById_idx`(`dispatchedById`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `workshop_delivery_lines` (
    `id` VARCHAR(191) NOT NULL,
    `deliveryId` VARCHAR(191) NOT NULL,
    `productId` VARCHAR(191) NOT NULL,
    `quantity` DECIMAL(18, 3) NOT NULL,
    `receivedQuantity` DECIMAL(18, 3) NOT NULL DEFAULT 0,
    `returnedQuantity` DECIMAL(18, 3) NOT NULL DEFAULT 0,

    INDEX `workshop_delivery_lines_productId_idx`(`productId`),
    UNIQUE INDEX `workshop_delivery_lines_deliveryId_productId_key`(`deliveryId`, `productId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `workshop_delivery_events` (
    `id` VARCHAR(191) NOT NULL,
    `deliveryId` VARCHAR(191) NOT NULL,
    `actorId` VARCHAR(191) NOT NULL,
    `action` VARCHAR(191) NOT NULL,
    `version` INTEGER NOT NULL,
    `clientRequestId` VARCHAR(191) NULL,
    `payloadHash` CHAR(64) NULL,
    `note` TEXT NOT NULL,
    `payload` JSON NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `workshop_delivery_events_clientRequestId_key`(`clientRequestId`),
    INDEX `workshop_delivery_events_deliveryId_createdAt_idx`(`deliveryId`, `createdAt`),
    INDEX `workshop_delivery_events_actorId_idx`(`actorId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `stock_document_leases` (
    `key` VARCHAR(191) NOT NULL,
    `ownerId` VARCHAR(191) NOT NULL,
    `token` VARCHAR(191) NOT NULL,
    `expiresAt` DATETIME(3) NOT NULL,

    INDEX `stock_document_leases_ownerId_idx`(`ownerId`),
    INDEX `stock_document_leases_expiresAt_idx`(`expiresAt`),
    PRIMARY KEY (`key`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `stock_returns` (
    `id` VARCHAR(191) NOT NULL,
    `trackingNumber` INTEGER NOT NULL AUTO_INCREMENT,
    `clientRequestId` VARCHAR(191) NOT NULL,
    `createHash` CHAR(64) NOT NULL,
    `sourceBranchId` VARCHAR(191) NOT NULL,
    `destinationBranchId` VARCHAR(191) NOT NULL,
    `sourceRequestId` VARCHAR(191) NULL,
    `businessDate` DATETIME(3) NOT NULL,
    `status` ENUM('DRAFT', 'SUBMITTED', 'DISPATCHED', 'RECEIVED', 'RESTORED', 'RESOLVED', 'CANCELLED') NOT NULL DEFAULT 'DRAFT',
    `version` INTEGER NOT NULL DEFAULT 1,
    `note` TEXT NOT NULL,
    `createdById` VARCHAR(191) NOT NULL,
    `dispatchedById` VARCHAR(191) NULL,
    `dispatchedAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `stock_returns_trackingNumber_key`(`trackingNumber`),
    UNIQUE INDEX `stock_returns_clientRequestId_key`(`clientRequestId`),
    INDEX `stock_returns_sourceBranchId_status_createdAt_idx`(`sourceBranchId`, `status`, `createdAt`),
    INDEX `stock_returns_destinationBranchId_status_createdAt_idx`(`destinationBranchId`, `status`, `createdAt`),
    INDEX `stock_returns_sourceRequestId_idx`(`sourceRequestId`),
    INDEX `stock_returns_createdById_idx`(`createdById`),
    INDEX `stock_returns_dispatchedById_idx`(`dispatchedById`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `stock_return_lines` (
    `id` VARCHAR(191) NOT NULL,
    `returnId` VARCHAR(191) NOT NULL,
    `productId` VARCHAR(191) NOT NULL,
    `quantity` DECIMAL(18, 3) NOT NULL,
    `receivedQuantity` DECIMAL(18, 3) NOT NULL DEFAULT 0,
    `restoredQuantity` DECIMAL(18, 3) NOT NULL DEFAULT 0,

    INDEX `stock_return_lines_productId_idx`(`productId`),
    UNIQUE INDEX `stock_return_lines_returnId_productId_key`(`returnId`, `productId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `stock_return_events` (
    `id` VARCHAR(191) NOT NULL,
    `returnId` VARCHAR(191) NOT NULL,
    `actorId` VARCHAR(191) NOT NULL,
    `action` VARCHAR(191) NOT NULL,
    `version` INTEGER NOT NULL,
    `clientRequestId` VARCHAR(191) NULL,
    `payloadHash` CHAR(64) NULL,
    `note` TEXT NOT NULL,
    `payload` JSON NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `stock_return_events_clientRequestId_key`(`clientRequestId`),
    INDEX `stock_return_events_returnId_createdAt_idx`(`returnId`, `createdAt`),
    INDEX `stock_return_events_actorId_idx`(`actorId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `sales_days` (
    `id` VARCHAR(191) NOT NULL,
    `branchId` VARCHAR(191) NOT NULL,
    `businessDate` DATETIME(3) NOT NULL,
    `activeReportId` VARCHAR(191) NULL,

    UNIQUE INDEX `sales_days_activeReportId_key`(`activeReportId`),
    UNIQUE INDEX `sales_days_branchId_businessDate_key`(`branchId`, `businessDate`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `sales_reports` (
    `id` VARCHAR(191) NOT NULL,
    `trackingNumber` INTEGER NOT NULL AUTO_INCREMENT,
    `clientRequestId` VARCHAR(191) NOT NULL,
    `createHash` CHAR(64) NOT NULL,
    `dayId` VARCHAR(191) NOT NULL,
    `branchId` VARCHAR(191) NOT NULL,
    `businessDate` DATETIME(3) NOT NULL,
    `status` ENUM('DRAFT', 'SUBMITTED', 'POSTED', 'REVERSED', 'CANCELLED') NOT NULL DEFAULT 'DRAFT',
    `version` INTEGER NOT NULL DEFAULT 1,
    `note` TEXT NOT NULL,
    `createdById` VARCHAR(191) NOT NULL,
    `postedById` VARCHAR(191) NULL,
    `reversedById` VARCHAR(191) NULL,
    `postedAt` DATETIME(3) NULL,
    `reversedAt` DATETIME(3) NULL,
    `reversalReason` TEXT NULL,
    `correctsReportId` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,
    `assignedToId` VARCHAR(191) NULL,

    UNIQUE INDEX `sales_reports_trackingNumber_key`(`trackingNumber`),
    UNIQUE INDEX `sales_reports_clientRequestId_key`(`clientRequestId`),
    INDEX `sales_reports_branchId_status_businessDate_idx`(`branchId`, `status`, `businessDate`),
    INDEX `sales_reports_dayId_idx`(`dayId`),
    INDEX `sales_reports_createdById_idx`(`createdById`),
    INDEX `sales_reports_postedById_idx`(`postedById`),
    INDEX `sales_reports_reversedById_idx`(`reversedById`),
    INDEX `sales_reports_correctsReportId_idx`(`correctsReportId`),
    INDEX `sales_reports_assignedToId_status_idx`(`assignedToId`, `status`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `sales_report_lines` (
    `id` VARCHAR(191) NOT NULL,
    `reportId` VARCHAR(191) NOT NULL,
    `productId` VARCHAR(191) NOT NULL,
    `quantity` DECIMAL(18, 3) NOT NULL,

    INDEX `sales_report_lines_productId_idx`(`productId`),
    UNIQUE INDEX `sales_report_lines_reportId_productId_key`(`reportId`, `productId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `sales_report_events` (
    `id` VARCHAR(191) NOT NULL,
    `reportId` VARCHAR(191) NOT NULL,
    `actorId` VARCHAR(191) NOT NULL,
    `action` VARCHAR(191) NOT NULL,
    `version` INTEGER NOT NULL,
    `clientRequestId` VARCHAR(191) NULL,
    `payloadHash` CHAR(64) NULL,
    `note` TEXT NOT NULL,
    `payload` JSON NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `sales_report_events_clientRequestId_key`(`clientRequestId`),
    INDEX `sales_report_events_reportId_createdAt_idx`(`reportId`, `createdAt`),
    INDEX `sales_report_events_actorId_idx`(`actorId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `user_admin_events` (
    `id` VARCHAR(191) NOT NULL,
    `targetId` VARCHAR(191) NOT NULL,
    `actorId` VARCHAR(191) NOT NULL,
    `action` VARCHAR(191) NOT NULL,
    `version` INTEGER NOT NULL,
    `reason` TEXT NOT NULL,
    `payload` JSON NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `user_admin_events_targetId_createdAt_idx`(`targetId`, `createdAt`),
    INDEX `user_admin_events_actorId_idx`(`actorId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `users` ADD CONSTRAINT `users_branchId_fkey` FOREIGN KEY (`branchId`) REFERENCES `branches`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `users` ADD CONSTRAINT `users_roleId_fkey` FOREIGN KEY (`roleId`) REFERENCES `roles`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `products` ADD CONSTRAINT `products_categoryId_fkey` FOREIGN KEY (`categoryId`) REFERENCES `product_categories`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `daily_requests` ADD CONSTRAINT `daily_requests_assignedToId_fkey` FOREIGN KEY (`assignedToId`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `daily_requests` ADD CONSTRAINT `daily_requests_createdById_fkey` FOREIGN KEY (`createdById`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `daily_requests` ADD CONSTRAINT `daily_requests_deletedById_fkey` FOREIGN KEY (`deletedById`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `daily_requests` ADD CONSTRAINT `daily_requests_branchId_fkey` FOREIGN KEY (`branchId`) REFERENCES `branches`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `request_edit_lease` ADD CONSTRAINT `request_edit_lease_dailyRequestId_fkey` FOREIGN KEY (`dailyRequestId`) REFERENCES `daily_requests`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `daily_request_lines` ADD CONSTRAINT `daily_request_lines_dailyRequestId_fkey` FOREIGN KEY (`dailyRequestId`) REFERENCES `daily_requests`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `daily_request_lines` ADD CONSTRAINT `daily_request_lines_productId_fkey` FOREIGN KEY (`productId`) REFERENCES `products`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `workflow_history` ADD CONSTRAINT `workflow_history_dailyRequestId_fkey` FOREIGN KEY (`dailyRequestId`) REFERENCES `daily_requests`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `workflow_history` ADD CONSTRAINT `workflow_history_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `stock_receipts` ADD CONSTRAINT `stock_receipts_branchId_fkey` FOREIGN KEY (`branchId`) REFERENCES `branches`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `stock_receipts` ADD CONSTRAINT `stock_receipts_createdById_fkey` FOREIGN KEY (`createdById`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `stock_receipts` ADD CONSTRAINT `stock_receipts_confirmedById_fkey` FOREIGN KEY (`confirmedById`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `stock_receipts` ADD CONSTRAINT `stock_receipts_reversedById_fkey` FOREIGN KEY (`reversedById`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `stock_receipts` ADD CONSTRAINT `stock_receipts_sourceRequestId_fkey` FOREIGN KEY (`sourceRequestId`) REFERENCES `daily_requests`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `stock_receipt_lines` ADD CONSTRAINT `stock_receipt_lines_receiptId_fkey` FOREIGN KEY (`receiptId`) REFERENCES `stock_receipts`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `stock_receipt_lines` ADD CONSTRAINT `stock_receipt_lines_productId_fkey` FOREIGN KEY (`productId`) REFERENCES `products`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `branch_stock_balances` ADD CONSTRAINT `branch_stock_balances_branchId_fkey` FOREIGN KEY (`branchId`) REFERENCES `branches`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `branch_stock_balances` ADD CONSTRAINT `branch_stock_balances_productId_fkey` FOREIGN KEY (`productId`) REFERENCES `products`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `stock_movements` ADD CONSTRAINT `stock_movements_branchId_fkey` FOREIGN KEY (`branchId`) REFERENCES `branches`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `stock_movements` ADD CONSTRAINT `stock_movements_productId_fkey` FOREIGN KEY (`productId`) REFERENCES `products`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `stock_movements` ADD CONSTRAINT `stock_movements_receiptId_fkey` FOREIGN KEY (`receiptId`) REFERENCES `stock_receipts`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `stock_movements` ADD CONSTRAINT `stock_movements_actorId_fkey` FOREIGN KEY (`actorId`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `stock_movements` ADD CONSTRAINT `stock_movements_originalMovementId_fkey` FOREIGN KEY (`originalMovementId`) REFERENCES `stock_movements`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `stock_movements` ADD CONSTRAINT `stock_movements_countId_fkey` FOREIGN KEY (`countId`) REFERENCES `stock_counts`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `stock_movements` ADD CONSTRAINT `stock_movements_wasteId_fkey` FOREIGN KEY (`wasteId`) REFERENCES `waste_cases`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `stock_movements` ADD CONSTRAINT `stock_movements_workshopReceiptId_fkey` FOREIGN KEY (`workshopReceiptId`) REFERENCES `workshop_receipts`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `stock_movements` ADD CONSTRAINT `stock_movements_deliveryId_fkey` FOREIGN KEY (`deliveryId`) REFERENCES `workshop_deliveries`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `stock_movements` ADD CONSTRAINT `stock_movements_returnId_fkey` FOREIGN KEY (`returnId`) REFERENCES `stock_returns`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `stock_movements` ADD CONSTRAINT `stock_movements_salesReportId_fkey` FOREIGN KEY (`salesReportId`) REFERENCES `sales_reports`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `stock_counts` ADD CONSTRAINT `stock_counts_branchId_fkey` FOREIGN KEY (`branchId`) REFERENCES `branches`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `stock_counts` ADD CONSTRAINT `stock_counts_createdById_fkey` FOREIGN KEY (`createdById`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `stock_counts` ADD CONSTRAINT `stock_counts_approvedById_fkey` FOREIGN KEY (`approvedById`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `stock_count_lines` ADD CONSTRAINT `stock_count_lines_countId_fkey` FOREIGN KEY (`countId`) REFERENCES `stock_counts`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `stock_count_lines` ADD CONSTRAINT `stock_count_lines_productId_fkey` FOREIGN KEY (`productId`) REFERENCES `products`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `stock_count_events` ADD CONSTRAINT `stock_count_events_countId_fkey` FOREIGN KEY (`countId`) REFERENCES `stock_counts`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `stock_count_events` ADD CONSTRAINT `stock_count_events_actorId_fkey` FOREIGN KEY (`actorId`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `product_images` ADD CONSTRAINT `product_images_productId_fkey` FOREIGN KEY (`productId`) REFERENCES `products`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `product_images` ADD CONSTRAINT `product_images_updatedById_fkey` FOREIGN KEY (`updatedById`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `catalog_events` ADD CONSTRAINT `catalog_events_productId_fkey` FOREIGN KEY (`productId`) REFERENCES `products`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `catalog_events` ADD CONSTRAINT `catalog_events_categoryId_fkey` FOREIGN KEY (`categoryId`) REFERENCES `product_categories`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `catalog_events` ADD CONSTRAINT `catalog_events_actorId_fkey` FOREIGN KEY (`actorId`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `waste_cases` ADD CONSTRAINT `waste_cases_branchId_fkey` FOREIGN KEY (`branchId`) REFERENCES `branches`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `waste_cases` ADD CONSTRAINT `waste_cases_createdById_fkey` FOREIGN KEY (`createdById`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `waste_cases` ADD CONSTRAINT `waste_cases_approvedById_fkey` FOREIGN KEY (`approvedById`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `waste_cases` ADD CONSTRAINT `waste_cases_reversedById_fkey` FOREIGN KEY (`reversedById`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `waste_case_lines` ADD CONSTRAINT `waste_case_lines_wasteId_fkey` FOREIGN KEY (`wasteId`) REFERENCES `waste_cases`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `waste_case_lines` ADD CONSTRAINT `waste_case_lines_productId_fkey` FOREIGN KEY (`productId`) REFERENCES `products`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `waste_case_events` ADD CONSTRAINT `waste_case_events_wasteId_fkey` FOREIGN KEY (`wasteId`) REFERENCES `waste_cases`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `waste_case_events` ADD CONSTRAINT `waste_case_events_actorId_fkey` FOREIGN KEY (`actorId`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `workshop_receipts` ADD CONSTRAINT `workshop_receipts_branchId_fkey` FOREIGN KEY (`branchId`) REFERENCES `branches`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `workshop_receipts` ADD CONSTRAINT `workshop_receipts_sourceRequestId_fkey` FOREIGN KEY (`sourceRequestId`) REFERENCES `daily_requests`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `workshop_receipts` ADD CONSTRAINT `workshop_receipts_createdById_fkey` FOREIGN KEY (`createdById`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `workshop_receipts` ADD CONSTRAINT `workshop_receipts_postedById_fkey` FOREIGN KEY (`postedById`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `workshop_receipts` ADD CONSTRAINT `workshop_receipts_reversedById_fkey` FOREIGN KEY (`reversedById`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `workshop_receipt_lines` ADD CONSTRAINT `workshop_receipt_lines_receiptId_fkey` FOREIGN KEY (`receiptId`) REFERENCES `workshop_receipts`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `workshop_receipt_lines` ADD CONSTRAINT `workshop_receipt_lines_productId_fkey` FOREIGN KEY (`productId`) REFERENCES `products`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `workshop_receipt_events` ADD CONSTRAINT `workshop_receipt_events_receiptId_fkey` FOREIGN KEY (`receiptId`) REFERENCES `workshop_receipts`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `workshop_receipt_events` ADD CONSTRAINT `workshop_receipt_events_actorId_fkey` FOREIGN KEY (`actorId`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `workshop_deliveries` ADD CONSTRAINT `workshop_deliveries_sourceBranchId_fkey` FOREIGN KEY (`sourceBranchId`) REFERENCES `branches`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `workshop_deliveries` ADD CONSTRAINT `workshop_deliveries_destinationBranchId_fkey` FOREIGN KEY (`destinationBranchId`) REFERENCES `branches`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `workshop_deliveries` ADD CONSTRAINT `workshop_deliveries_sourceRequestId_fkey` FOREIGN KEY (`sourceRequestId`) REFERENCES `daily_requests`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `workshop_deliveries` ADD CONSTRAINT `workshop_deliveries_createdById_fkey` FOREIGN KEY (`createdById`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `workshop_deliveries` ADD CONSTRAINT `workshop_deliveries_dispatchedById_fkey` FOREIGN KEY (`dispatchedById`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `workshop_delivery_lines` ADD CONSTRAINT `workshop_delivery_lines_deliveryId_fkey` FOREIGN KEY (`deliveryId`) REFERENCES `workshop_deliveries`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `workshop_delivery_lines` ADD CONSTRAINT `workshop_delivery_lines_productId_fkey` FOREIGN KEY (`productId`) REFERENCES `products`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `workshop_delivery_events` ADD CONSTRAINT `workshop_delivery_events_deliveryId_fkey` FOREIGN KEY (`deliveryId`) REFERENCES `workshop_deliveries`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `workshop_delivery_events` ADD CONSTRAINT `workshop_delivery_events_actorId_fkey` FOREIGN KEY (`actorId`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `stock_document_leases` ADD CONSTRAINT `stock_document_leases_ownerId_fkey` FOREIGN KEY (`ownerId`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `stock_returns` ADD CONSTRAINT `stock_returns_sourceBranchId_fkey` FOREIGN KEY (`sourceBranchId`) REFERENCES `branches`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `stock_returns` ADD CONSTRAINT `stock_returns_destinationBranchId_fkey` FOREIGN KEY (`destinationBranchId`) REFERENCES `branches`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `stock_returns` ADD CONSTRAINT `stock_returns_sourceRequestId_fkey` FOREIGN KEY (`sourceRequestId`) REFERENCES `daily_requests`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `stock_returns` ADD CONSTRAINT `stock_returns_createdById_fkey` FOREIGN KEY (`createdById`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `stock_returns` ADD CONSTRAINT `stock_returns_dispatchedById_fkey` FOREIGN KEY (`dispatchedById`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `stock_return_lines` ADD CONSTRAINT `stock_return_lines_returnId_fkey` FOREIGN KEY (`returnId`) REFERENCES `stock_returns`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `stock_return_lines` ADD CONSTRAINT `stock_return_lines_productId_fkey` FOREIGN KEY (`productId`) REFERENCES `products`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `stock_return_events` ADD CONSTRAINT `stock_return_events_returnId_fkey` FOREIGN KEY (`returnId`) REFERENCES `stock_returns`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `stock_return_events` ADD CONSTRAINT `stock_return_events_actorId_fkey` FOREIGN KEY (`actorId`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `sales_days` ADD CONSTRAINT `sales_days_branchId_fkey` FOREIGN KEY (`branchId`) REFERENCES `branches`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `sales_days` ADD CONSTRAINT `sales_days_activeReportId_fkey` FOREIGN KEY (`activeReportId`) REFERENCES `sales_reports`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `sales_reports` ADD CONSTRAINT `sales_reports_dayId_fkey` FOREIGN KEY (`dayId`) REFERENCES `sales_days`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `sales_reports` ADD CONSTRAINT `sales_reports_branchId_fkey` FOREIGN KEY (`branchId`) REFERENCES `branches`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `sales_reports` ADD CONSTRAINT `sales_reports_createdById_fkey` FOREIGN KEY (`createdById`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `sales_reports` ADD CONSTRAINT `sales_reports_postedById_fkey` FOREIGN KEY (`postedById`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `sales_reports` ADD CONSTRAINT `sales_reports_reversedById_fkey` FOREIGN KEY (`reversedById`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `sales_reports` ADD CONSTRAINT `sales_reports_correctsReportId_fkey` FOREIGN KEY (`correctsReportId`) REFERENCES `sales_reports`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `sales_reports` ADD CONSTRAINT `sales_reports_assignedToId_fkey` FOREIGN KEY (`assignedToId`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `sales_report_lines` ADD CONSTRAINT `sales_report_lines_reportId_fkey` FOREIGN KEY (`reportId`) REFERENCES `sales_reports`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `sales_report_lines` ADD CONSTRAINT `sales_report_lines_productId_fkey` FOREIGN KEY (`productId`) REFERENCES `products`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `sales_report_events` ADD CONSTRAINT `sales_report_events_reportId_fkey` FOREIGN KEY (`reportId`) REFERENCES `sales_reports`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `sales_report_events` ADD CONSTRAINT `sales_report_events_actorId_fkey` FOREIGN KEY (`actorId`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `user_admin_events` ADD CONSTRAINT `user_admin_events_targetId_fkey` FOREIGN KEY (`targetId`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `user_admin_events` ADD CONSTRAINT `user_admin_events_actorId_fkey` FOREIGN KEY (`actorId`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
