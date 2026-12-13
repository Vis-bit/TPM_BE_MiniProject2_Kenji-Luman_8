-- CreateTable
CREATE TABLE `categories` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(191) NOT NULL,
    `description` VARCHAR(191) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `categories_name_key`(`name`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `pokemon_entries` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `dex_id` INTEGER NULL,
    `name` VARCHAR(191) NOT NULL,
    `base_experience` INTEGER NOT NULL DEFAULT 0,
    `height_dm` INTEGER NOT NULL DEFAULT 0,
    `weight_hg` INTEGER NOT NULL DEFAULT 0,
    `sprite_url` VARCHAR(191) NULL,
    `hp` INTEGER NOT NULL DEFAULT 0,
    `attack` INTEGER NOT NULL DEFAULT 0,
    `defense` INTEGER NOT NULL DEFAULT 0,
    `types_text` VARCHAR(191) NOT NULL,
    `abilities_text` VARCHAR(191) NOT NULL,
    `moves_text` VARCHAR(191) NOT NULL,
    `is_custom` BOOLEAN NOT NULL DEFAULT false,
    `category_id` INTEGER NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `pokemon_entries_name_key`(`name`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `pokemon_entries` ADD CONSTRAINT `pokemon_entries_category_id_fkey` FOREIGN KEY (`category_id`) REFERENCES `categories`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
