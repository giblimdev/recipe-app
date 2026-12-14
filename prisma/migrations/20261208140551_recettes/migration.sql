-- AlterTable
ALTER TABLE "allergen" ADD COLUMN     "savedAllergenJson" JSONB;

-- AlterTable
ALTER TABLE "ingredient" ADD COLUMN     "savedIngredientJson" JSONB;

-- AlterTable
ALTER TABLE "ingredient_category" ADD COLUMN     "savedIngredientCategoryJson" JSONB;
