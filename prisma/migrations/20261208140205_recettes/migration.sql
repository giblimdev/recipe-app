/*
  Warnings:

  - The primary key for the `recipe` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `allergen` on the `recipe` table. All the data in the column will be lost.
  - You are about to drop the column `id` on the `recipe` table. All the data in the column will be lost.
  - You are about to drop the column `saverecipe` on the `recipe` table. All the data in the column will be lost.
  - The `difficulty` column on the `recipe` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - The `status` column on the `recipe` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - You are about to drop the column `allergen` on the `recipe_ingredient` table. All the data in the column will be lost.
  - You are about to drop the column `ingredientCategory` on the `recipe_ingredient` table. All the data in the column will be lost.
  - You are about to drop the column `position` on the `recipe_ingredient` table. All the data in the column will be lost.
  - You are about to alter the column `quantity` on the `recipe_ingredient` table. The data in that column could be lost. The data in that column will be cast from `DoublePrecision` to `Decimal(12,3)`.
  - The `unit` column on the `recipe_ingredient` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - You are about to drop the column `position` on the `recipe_step` table. All the data in the column will be lost.
  - You are about to drop the `Ingredient` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `SaveReciepes` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `_IngredientToSaveReciepes` table. If the table is not empty, all the data it contains will be lost.
  - The required column `recipeid` was added to the `recipe` table with a prisma-level default value. This is not possible if the table is not empty. Please add this column as optional, then populate it before making it required.
  - Added the required column `updatedAt` to the `recipe_ingredient` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "Unit" AS ENUM ('G', 'KG', 'ML', 'CL', 'L', 'PIECE', 'CUILLERE_A_CAFE', 'CUILLERE_A_SOUPE', 'PINCEE');

-- CreateEnum
CREATE TYPE "Difficulty" AS ENUM ('EASY', 'MEDIUM', 'HARD');

-- CreateEnum
CREATE TYPE "RecipeStatus" AS ENUM ('DRAFT', 'PUBLISHED', 'ARCHIVED');

-- DropForeignKey
ALTER TABLE "Ingredient" DROP CONSTRAINT "Ingredient_authorId_fkey";

-- DropForeignKey
ALTER TABLE "SaveReciepes" DROP CONSTRAINT "SaveReciepes_authorId_fkey";

-- DropForeignKey
ALTER TABLE "SaveReciepes" DROP CONSTRAINT "SaveReciepes_workspaceId_fkey";

-- DropForeignKey
ALTER TABLE "_IngredientToSaveReciepes" DROP CONSTRAINT "_IngredientToSaveReciepes_A_fkey";

-- DropForeignKey
ALTER TABLE "_IngredientToSaveReciepes" DROP CONSTRAINT "_IngredientToSaveReciepes_B_fkey";

-- DropForeignKey
ALTER TABLE "recipe_ingredient" DROP CONSTRAINT "recipe_ingredient_recipeId_fkey";

-- DropForeignKey
ALTER TABLE "recipe_step" DROP CONSTRAINT "recipe_step_recipeId_fkey";

-- DropIndex
DROP INDEX "recipe_ingredient_recipeId_idx";

-- DropIndex
DROP INDEX "recipe_step_recipeId_position_idx";

-- AlterTable
ALTER TABLE "recipe" DROP CONSTRAINT "recipe_pkey",
DROP COLUMN "allergen",
DROP COLUMN "id",
DROP COLUMN "saverecipe",
ADD COLUMN     "authorId" TEXT,
ADD COLUMN     "imageUrl" TEXT,
ADD COLUMN     "recipeid" TEXT NOT NULL,
ADD COLUMN     "savedRecipeJson" JSONB,
ADD COLUMN     "unitEstimatedCost" DECIMAL(12,2),
ADD COLUMN     "yieldQuantity" DECIMAL(12,3),
ADD COLUMN     "yieldUnit" "Unit",
ALTER COLUMN "category" DROP NOT NULL,
ALTER COLUMN "cuisine" DROP NOT NULL,
DROP COLUMN "difficulty",
ADD COLUMN     "difficulty" "Difficulty" NOT NULL DEFAULT 'MEDIUM',
ALTER COLUMN "language" DROP NOT NULL,
DROP COLUMN "status",
ADD COLUMN     "status" "RecipeStatus" NOT NULL DEFAULT 'DRAFT',
ADD CONSTRAINT "recipe_pkey" PRIMARY KEY ("recipeid");

-- AlterTable
ALTER TABLE "recipe_ingredient" DROP COLUMN "allergen",
DROP COLUMN "ingredientCategory",
DROP COLUMN "position",
ADD COLUMN     "displayOrder" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "ingredientId" TEXT,
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL,
ALTER COLUMN "quantity" SET DATA TYPE DECIMAL(12,3),
DROP COLUMN "unit",
ADD COLUMN     "unit" "Unit";

-- AlterTable
ALTER TABLE "recipe_step" DROP COLUMN "position",
ADD COLUMN     "displayOrder" INTEGER NOT NULL DEFAULT 0;

-- DropTable
DROP TABLE "Ingredient";

-- DropTable
DROP TABLE "SaveReciepes";

-- DropTable
DROP TABLE "_IngredientToSaveReciepes";

-- DropEnum
DROP TYPE "Allergen";

-- DropEnum
DROP TYPE "IngredientCategory";

-- CreateTable
CREATE TABLE "allergen" (
    "id" TEXT NOT NULL,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "allergen_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ingredient_category" (
    "id" TEXT NOT NULL,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ingredient_category_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ingredient" (
    "id" TEXT NOT NULL,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "imageUrl" TEXT,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "defaultUnit" "Unit",
    "unitPrice" DECIMAL(12,2) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ingredient_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "_AllergenToIngredient" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_AllergenToIngredient_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateTable
CREATE TABLE "_IngredientToIngredientCategory" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_IngredientToIngredientCategory_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE UNIQUE INDEX "allergen_name_key" ON "allergen"("name");

-- CreateIndex
CREATE UNIQUE INDEX "ingredient_category_name_key" ON "ingredient_category"("name");

-- CreateIndex
CREATE INDEX "ingredient_name_idx" ON "ingredient"("name");

-- CreateIndex
CREATE INDEX "_AllergenToIngredient_B_index" ON "_AllergenToIngredient"("B");

-- CreateIndex
CREATE INDEX "_IngredientToIngredientCategory_B_index" ON "_IngredientToIngredientCategory"("B");

-- CreateIndex
CREATE INDEX "recipe_workspaceId_status_idx" ON "recipe"("workspaceId", "status");

-- CreateIndex
CREATE INDEX "recipe_authorId_idx" ON "recipe"("authorId");

-- CreateIndex
CREATE INDEX "recipe_ingredient_recipeId_displayOrder_idx" ON "recipe_ingredient"("recipeId", "displayOrder");

-- CreateIndex
CREATE INDEX "recipe_ingredient_ingredientId_idx" ON "recipe_ingredient"("ingredientId");

-- CreateIndex
CREATE INDEX "recipe_step_recipeId_displayOrder_idx" ON "recipe_step"("recipeId", "displayOrder");

-- AddForeignKey
ALTER TABLE "recipe_ingredient" ADD CONSTRAINT "recipe_ingredient_ingredientId_fkey" FOREIGN KEY ("ingredientId") REFERENCES "ingredient"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "recipe_ingredient" ADD CONSTRAINT "recipe_ingredient_recipeId_fkey" FOREIGN KEY ("recipeId") REFERENCES "recipe"("recipeid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "recipe" ADD CONSTRAINT "recipe_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "user"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "recipe_step" ADD CONSTRAINT "recipe_step_recipeId_fkey" FOREIGN KEY ("recipeId") REFERENCES "recipe"("recipeid") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_AllergenToIngredient" ADD CONSTRAINT "_AllergenToIngredient_A_fkey" FOREIGN KEY ("A") REFERENCES "allergen"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_AllergenToIngredient" ADD CONSTRAINT "_AllergenToIngredient_B_fkey" FOREIGN KEY ("B") REFERENCES "ingredient"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_IngredientToIngredientCategory" ADD CONSTRAINT "_IngredientToIngredientCategory_A_fkey" FOREIGN KEY ("A") REFERENCES "ingredient"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_IngredientToIngredientCategory" ADD CONSTRAINT "_IngredientToIngredientCategory_B_fkey" FOREIGN KEY ("B") REFERENCES "ingredient_category"("id") ON DELETE CASCADE ON UPDATE CASCADE;
