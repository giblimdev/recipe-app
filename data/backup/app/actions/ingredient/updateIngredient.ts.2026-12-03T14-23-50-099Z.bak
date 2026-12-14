/*
path :           app/actions/ingredient/updateIngredient.ts
tag :            ["ingredient", "action", "update", "crud"]
projectId:       <UltimateBaseApp>
type:            action
generic:         false

role:            Server Action de mise à jour d'un Ingredient. Valide via
                 updateIngredientSchema, met à jour saveIngredients,
                 revalide le chemin.
flow:            "use server" → parse → prisma.ingredient.update →
                 revalidatePath → résultat.
ecosystem:       Ingredient = [ ...voir lib/validations/ingredient.ts... ]
relatedFiles:    ["@/lib/validations/ingredient", "@/lib/prisma"]
imports:         ["server-only", "@/lib/validations/ingredient",
                  "@/lib/prisma", "next/cache"]
exports:         ["updateIngredient"]
useBy:           ["@/components/ingredient/IngredientForm.tsx",
                  "@/app/(app)/business/reciepe/ingredients/[id]/edit/page.tsx"]

userStories:     ["*en tant que je veux modifier un ingrédient"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
"use server";

import "server-only";
import { revalidatePath } from "next/cache";
import { updateIngredientSchema } from "@/lib/validations/ingredient";
import { prisma } from "@/lib/db";

export type UpdateIngredientResult =
  | { ok: true }
  | { ok: false; error: string };

export async function updateIngredient(
  raw: unknown,
): Promise<UpdateIngredientResult> {
  const parsed = updateIngredientSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Entrée invalide",
    };
  }

  const { id, saveIngredients } = parsed.data;

  try {
    await prisma.ingredient.update({
      where: { id },
      data: {
        ...(saveIngredients !== undefined ? { saveIngredients } : {}),
      },
    });

    revalidatePath("/business/reciepe/ingredients");
    revalidatePath(`/business/reciepe/ingredients/${id}`);
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Mise à jour impossible",
    };
  }
}
