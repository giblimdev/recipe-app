/*
path :           app/actions/recipe/bulkImportRecipes.ts
tag :            ["recipe", "action", "import", "bulk", "crud"]
projectId:       <UltimateBaseApp>
type:            action
generic:         false

role:            Import en masse de recettes depuis un JSON compatible
                 avec RECIPE_IMPORT_TEMPLATE / serializeRecipesToImportJson.
flow:            "use server" → bulkImportRecipesSchema → getSession →
                 prisma.$transaction(map create) → revalidatePath → { count }.
ecosystem:       Recipe = [ ...voir lib/validations/recipe.ts... ]
relatedFiles:    ["@/lib/validations/recipe", "@/lib/db",
                  "@/lib/auth/session", "@/lib/json-templates/recipe"]
imports:         ["server-only", "@/lib/validations/recipe", "@/lib/db",
                  "@/lib/auth/session", "next/cache"]
exports:         ["bulkImportRecipes"]
useBy:           ["@/app/(app)/business/reciepe/page.tsx"]

userStories:     ["*en tant que je veux importer des recettes en masse"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
"use server";

import "server-only";
import { revalidatePath } from "next/cache";
import { bulkImportRecipesSchema } from "@/lib/validations/recipe";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth/session";

export type BulkImportRecipesResult =
  | { ok: true; count: number }
  | { ok: false; error: string };

export async function bulkImportRecipes(
  raw: unknown,
): Promise<BulkImportRecipesResult> {
  const parsed = bulkImportRecipesSchema.safeParse(raw);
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
      parsed.data.items.map((content) =>
        prisma.saveReciepes.create({
          data: { saveReciepes: content, authorId },
        }),
      ),
    );
    revalidatePath("/business/reciepe");
    return { ok: true, count: parsed.data.items.length };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Import impossible",
    };
  }
}