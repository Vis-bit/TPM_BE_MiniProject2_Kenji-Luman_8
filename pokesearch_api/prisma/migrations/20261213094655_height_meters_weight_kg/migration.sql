/*
  Warnings:

  - You are about to drop the column `height_dm` on the `pokemon_entries` table. All the data in the column will be lost.
  - You are about to drop the column `weight_hg` on the `pokemon_entries` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE `pokemon_entries` DROP COLUMN `height_dm`,
    DROP COLUMN `weight_hg`,
    ADD COLUMN `height_meters` DOUBLE NOT NULL DEFAULT 0,
    ADD COLUMN `weight_kg` DOUBLE NOT NULL DEFAULT 0;
