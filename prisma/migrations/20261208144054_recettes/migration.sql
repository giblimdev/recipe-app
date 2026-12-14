-- DropForeignKey
ALTER TABLE "recipe_step" DROP CONSTRAINT "recipe_step_recipeId_fkey";

-- AddForeignKey
ALTER TABLE "recipe_step" ADD CONSTRAINT "recipe_step_recipeId_fkey" FOREIGN KEY ("recipeId") REFERENCES "recipe"("recipeid") ON DELETE CASCADE ON UPDATE CASCADE;
