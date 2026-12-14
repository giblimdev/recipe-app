/*
path :           app/actions/ingredient/createIngredient.ts
tag :            ["ingredient", "action", "create", "crud"]
projectId:       <UltimateBaseApp>
type:            action
generic:         false

role:            Server Action de création d'un Ingredient. Valide l'entrée
                 via createIngredientSchema, récupère l'authorId de session,
                 persiste dans Prisma et revalide le chemin.
flow:            "use server" → parse input → auth() → prisma.ingredient.create
                 → revalidatePath → { ok, data } | { ok:false, error }.
ecosystem:       Ingredient = [ ...voir lib/validations/ingredient.ts... ]
relatedFiles:    ["@/lib/validations/ingredient",
                  "@/lib/prisma",
                  "@/lib/auth/session"]
imports:         ["server-only", "@/lib/validations/ingredient",
                  "@/lib/prisma", "@/lib/auth/session", "next/cache"]
exports:         ["createIngredient"]
useBy:           ["@/components/ingredient/IngredientForm.tsx",
                  "@/app/(app)/business/reciepe/ingredients/new/page.tsx"]

userStories:     ["*en tant que je veux créer un ingrédient"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
"use server";

import "server-only";
import { revalidatePath } from "next/cache";
import { createIngredientSchema } from "@/lib/validations/ingredient";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth/session";

export type CreateIngredientResult =
  | { ok: true; data: { id: string } }
  | { ok: false; error: string };

export async function createIngredient(
  raw: unknown,
): Promise<CreateIngredientResult> {
  const parsed = createIngredientSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Entrée invalide",
    };
  }

  const session = await getSession();
  const authorId = session?.user?.id ?? null;

  try {
    const created = await prisma.ingredient.create({
      data: {
        saveIngredients: parsed.data.saveIngredients,
        authorId,
      },
      select: { id: true },
    });

    revalidatePath("/business/reciepe/ingredients");
    return { ok: true, data: created };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Création impossible",
    };
  }
}
