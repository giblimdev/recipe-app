-- AlterTable
ALTER TABLE "membership" ADD COLUMN     "displayOrder" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "team" ALTER COLUMN "displayOrder" SET DEFAULT 0;

-- AlterTable
ALTER TABLE "workspace" ADD COLUMN     "displayOrder" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "workspace_settings" ADD COLUMN     "displayOrder" INTEGER NOT NULL DEFAULT 0;
