-- CreateTable
CREATE TABLE "Ingredient" (
    "id" TEXT NOT NULL,
    "saveIngredients" JSONB,
    "authorId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "Ingredient_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "_IngredientToSaveReciepes" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_IngredientToSaveReciepes_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE INDEX "_IngredientToSaveReciepes_B_index" ON "_IngredientToSaveReciepes"("B");

-- AddForeignKey
ALTER TABLE "Ingredient" ADD CONSTRAINT "Ingredient_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "user"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_IngredientToSaveReciepes" ADD CONSTRAINT "_IngredientToSaveReciepes_A_fkey" FOREIGN KEY ("A") REFERENCES "Ingredient"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_IngredientToSaveReciepes" ADD CONSTRAINT "_IngredientToSaveReciepes_B_fkey" FOREIGN KEY ("B") REFERENCES "SaveReciepes"("id") ON DELETE CASCADE ON UPDATE CASCADE;
