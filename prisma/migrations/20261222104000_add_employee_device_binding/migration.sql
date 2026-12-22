ALTER TABLE `User`
  ADD COLUMN `deviceBindingEnabled` BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN `approvedDeviceHash` CHAR(64) NULL,
  ADD COLUMN `approvedDeviceLabel` VARCHAR(191) NULL,
  ADD COLUMN `approvedDeviceBoundAt` DATETIME(3) NULL;
