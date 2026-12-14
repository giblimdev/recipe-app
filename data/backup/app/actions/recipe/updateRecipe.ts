/*
path :           app/actions/recipe/updateRecipe.ts
tag :            ["recipe", "action", "update", "crud"]
projectId:       <UltimateBaseApp>
type:            action
generic:         false

role:            Server Action de mise à jour d'une SaveReciepes.
flow:            "use server" → updateRecipeSchema →
                 prisma.saveReciepes.update → revalidatePath.
ecosystem:       Recipe = [ ...voir lib/validations/recipe.ts... ]
relatedFiles:    ["@/lib/validations/recipe", "@/lib/db"]
imports:         ["server-only", "@/lib/validations/recipe", "@/lib/db",
                  "next/cache"]
exports:         ["updateRecipe"]
useBy:           ["@/components/recipe/RecipeForm.tsx",
                  "@/app/(app)/business/reciepe/[id]/edit/page.tsx"]

userStories:     ["*en tant que je veux modifier une recette"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
"use server";

import "server-only";
import { revalidatePath } from "next/cache";
import { updateRecipeSchema } from "@/lib/validations/recipe";
import { prisma } from "@/lib/db";

export type UpdateRecipeResult = { ok: true } | { ok: false; error: string };

export async function updateRecipe(raw: unknown): Promise<UpdateRecipeResult> {
  const parsed = updateRecipeSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Entrée invalide",
    };
  }

  const { id, saveReciepes, workspaceId } = parsed.data;

  try {
    await prisma.saveReciepes.update({
      where: { id },
      data: {
        ...(saveReciepes !== undefined ? { saveReciepes } : {}),
        ...(workspaceId !== undefined ? { workspaceId } : {}),
      },
    });
    revalidatePath("/business/reciepe");
    revalidatePath(`/business/reciepe/${id}`);
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Mise à jour impossible",
    };
  }
}