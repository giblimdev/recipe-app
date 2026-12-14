/*
path :           app/actions/ingredient/bulkImportIngredients.ts
tag :            ["ingredient", "action", "import", "bulk", "crud"]
projectId:       <UltimateBaseApp>
type:            action
generic:         false

role:            Import en masse d'ingrédients depuis un JSON (format
                 INGREDIENT_IMPORT_TEMPLATE / serializeIngredientsToImportJson).
                 Crée un Ingredient par ligne importée.
flow:            "use server" → bulkImportIngredientsSchema → auth() →
                 prisma.ingredient.createMany? (non : JsonB par ligne) →
                 boucle create → revalidatePath → { ok, count }.
ecosystem:       Ingredient = [ ...voir lib/validations/ingredient.ts... ]
relatedFiles:    ["@/lib/validations/ingredient", "@/lib/prisma",
                  "@/lib/json-templates/ingredient"]
imports:         ["server-only", "@/lib/validations/ingredient",
                  "@/lib/prisma", "@/lib/auth/session", "next/cache"]
exports:         ["bulkImportIngredients"]
useBy:           ["@/app/(app)/business/reciepe/ingredients/page.tsx"]

userStories:     ["*en tant que je veux importer des ingrédients en masse"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
"use server";

import "server-only";
import { revalidatePath } from "next/cache";
import { bulkImportIngredientsSchema } from "@/lib/validations/ingredient";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth/session";

export type BulkImportIngredientsResult =
  | { ok: true; count: number }
  | { ok: false; error: string };

export async function bulkImportIngredients(
  raw: unknown,
): Promise<BulkImportIngredientsResult> {
  const parsed = bulkImportIngredientsSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "JSON invalide",
    };
  }

  const session = await getSession();
  const authorId = session?.user?.id ?? null;

  try {
    await prisma.$transaction(
      parsed.data.items.map((line) =>
        prisma.ingredient.create({
          data: {
            saveIngredients: [line],
            authorId,
          },
        }),
      ),
    );

    revalidatePath("/business/reciepe/ingredients");
    return { ok: true, count: parsed.data.items.length };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Import impossible",
    };
  }
}
