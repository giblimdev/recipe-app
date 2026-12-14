/*
  Warnings:

  - You are about to drop the column `iamage` on the `team` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "team" DROP COLUMN "iamage",
ADD COLUMN     "image" TEXT;
