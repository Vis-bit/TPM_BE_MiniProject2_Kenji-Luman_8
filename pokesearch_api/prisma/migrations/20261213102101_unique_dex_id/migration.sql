/*
  Warnings:

  - A unique constraint covering the columns `[dex_id]` on the table `pokemon_entries` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX `pokemon_entries_dex_id_key` ON `pokemon_entries`(`dex_id`);
