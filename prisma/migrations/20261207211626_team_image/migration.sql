/*
  Warnings:

  - You are about to drop the column `image` on the `team` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "team" DROP COLUMN "image",
ADD COLUMN     "imageUrl" TEXT;
