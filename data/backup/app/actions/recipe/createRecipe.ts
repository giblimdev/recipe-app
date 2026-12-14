/*
path :           app/actions/recipe/createRecipe.ts
tag :            ["recipe", "action", "create", "crud"]
projectId:       <UltimateBaseApp>
type:            action
generic:         false

role:            Server Action de création d'une SaveReciepes. Valide via
                 createRecipeSchema, récupère authorId, persiste en JsonB.
flow:            "use server" → parse → getSession → prisma.saveReciepes.create
                 → revalidatePath → { ok, data } | { ok:false, error }.
ecosystem:       Recipe = [ ...voir lib/validations/recipe.ts... ]
relatedFiles:    ["@/lib/validations/recipe", "@/lib/db",
                  "@/lib/auth/session"]
imports:         ["server-only", "@/lib/validations/recipe", "@/lib/db",
                  "@/lib/auth/session", "next/cache"]
exports:         ["createRecipe"]
useBy:           ["@/components/recipe/RecipeForm.tsx",
                  "@/app/(app)/business/reciepe/new/page.tsx"]

userStories:     ["*en tant que je veux créer une recette"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
"use server";

import "server-only";
import { revalidatePath } from "next/cache";
import { createRecipeSchema } from "@/lib/validations/recipe";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth/session";

export type CreateRecipeResult =
  | { ok: true; data: { id: string } }
  | { ok: false; error: string };

export async function createRecipe(raw: unknown): Promise<CreateRecipeResult> {
  const parsed = createRecipeSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Entrée invalide",
    };
  }

  const session = await getSession();
  const authorId = session?.user?.id ?? null;

  try {
    const created = await prisma.saveReciepes.create({
      data: {
        saveReciepes: parsed.data.saveReciepes,
        workspaceId: parsed.data.workspaceId ?? null,
        authorId,
      },
      select: { id: true },
    });
    revalidatePath("/business/reciepe");
    return { ok: true, data: created };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Création impossible",
    };
  }
}