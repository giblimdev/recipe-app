-- AlterTable
ALTER TABLE "ingredient" ADD COLUMN     "workspaceId" TEXT;

-- AlterTable
ALTER TABLE "menu_item" ADD COLUMN     "recipeId" TEXT;

-- AlterTable
ALTER TABLE "recipe" ADD COLUMN     "RecipeCategories" TEXT[];

-- CreateIndex
CREATE INDEX "ingredient_workspaceId_idx" ON "ingredient"("workspaceId");

-- AddForeignKey
ALTER TABLE "menu_item" ADD CONSTRAINT "menu_item_recipeId_fkey" FOREIGN KEY ("recipeId") REFERENCES "recipe"("recipeid") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ingredient" ADD CONSTRAINT "ingredient_workspaceId_fkey" FOREIGN KEY ("workspaceId") REFERENCES "workspace"("id") ON DELETE CASCADE ON UPDATE CASCADE;
