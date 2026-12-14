/*
path :           app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/IngredientCategory.ts
tag :            ["action", "ingredient-category", "crud", "server-action"]
projectId:       <UltimateBaseApp>
type:            action
generic:         false

role:            Server Actions pour le référentiel IngredientCategory (global).
                 CRUD + liste ordonnée par displayOrder. Alimente le formulaire
                 ingrédient et les filtres. La table est initialement peuplée
                 depuis INGREDIENT_CATEGORIES (seed manuel).

flow:            listCategoriesAction → auth → findMany trié → retour.
                 createCategoryAction → auth → schema → create → revalidate.

ecosystem:       Ingredient = [
                   "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/IngredientCategory.ts",
                   "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/allergen.ts",
                   "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/ingredient.repo.ts",
                   "@/lib/constants.ts",
                   "@/lib/validations/ingredient.ts",
                 ]
relatedFiles:    ["@/lib/db.ts",
                  "@/lib/auth/auth.ts",
                  "@/lib/validations/ingredient.ts",
                  "@/lib/constants.ts"]
imports:         ["next/cache",
                  "next/headers",
                  "@/lib/db",
                  "@/lib/auth/auth",
                  "@/lib/validations/ingredient"]
exports:         ["listCategoriesAction",
                  "createCategoryAction",
                  "updateCategoryAction",
                  "deleteCategoryAction"]
useBy:           ["@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/ingredients/new/page.tsx"]

userStories:     ["*en tant qu'administrateur je veux organiser mes ingrédients par catégorie"]
status:          planned
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { prisma } from "@/lib/db";
import { auth } from "@/lib/auth/auth";
import { ingredientCategorySchema } from "@/lib/validations/ingredient";

export type ActionResult<T = void> =
  | { success: true; data: T }
  | { success: false; error: string; fieldErrors?: Record<string, string[]> };

async function requireUser() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) throw new Error("Vous devez être connecté");
  return session.user;
}

/**
 * Convertit les issues Zod v4 en Record<path, messages[]>.
 * Zod v4 type `issue.path` en PropertyKey[] (string | number | symbol) ;
 * on convertit chaque segment en string avant le join.
 */
function zodToFieldErrors(
  issues: ReadonlyArray<{ path: ReadonlyArray<PropertyKey>; message: string }>,
): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  for (const issue of issues) {
    const key =
      issue.path.map((segment) => String(segment)).join(".") || "_root";
    if (!out[key]) out[key] = [];
    out[key].push(issue.message);
  }
  return out;
}

function errorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : "Une erreur inattendue est survenue";
}

export async function listCategoriesAction() {
  try {
    await requireUser();
    return await prisma.ingredientCategory.findMany({
      orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
    });
  } catch {
    return [];
  }
}

export async function createCategoryAction(
  wslug: string,
  tslug: string,
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  const parsed = ingredientCategorySchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: "Certains champs sont invalides",
      fieldErrors: zodToFieldErrors(parsed.error.issues),
    };
  }

  try {
    await requireUser();
    const created = await prisma.ingredientCategory.create({
      data: {
        name: parsed.data.name,
        description: parsed.data.description ?? null,
        displayOrder: parsed.data.displayOrder,
      },
      select: { id: true },
    });
    revalidatePath(`/business/workspace/${wslug}/teams/${tslug}/recipe`);
    return { success: true, data: { id: created.id } };
  } catch (error) {
    return { success: false, error: errorMessage(error) };
  }
}

export async function updateCategoryAction(
  wslug: string,
  tslug: string,
  id: string,
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  const parsed = ingredientCategorySchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: "Certains champs sont invalides",
      fieldErrors: zodToFieldErrors(parsed.error.issues),
    };
  }

  try {
    await requireUser();
    await prisma.ingredientCategory.update({
      where: { id },
      data: {
        name: parsed.data.name,
        description: parsed.data.description ?? null,
        displayOrder: parsed.data.displayOrder,
      },
    });
    revalidatePath(`/business/workspace/${wslug}/teams/${tslug}/recipe`);
    return { success: true, data: { id } };
  } catch (error) {
    return { success: false, error: errorMessage(error) };
  }
}

export async function deleteCategoryAction(
  wslug: string,
  tslug: string,
  id: string,
): Promise<ActionResult> {
  try {
    await requireUser();
    await prisma.ingredientCategory.delete({ where: { id } });
    revalidatePath(`/business/workspace/${wslug}/teams/${tslug}/recipe`);
    return { success: true, data: undefined };
  } catch (error) {
    return { success: false, error: errorMessage(error) };
  }
}