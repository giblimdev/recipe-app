/*
path :           app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/allergen.ts
tag :            ["action", "allergen", "crud", "server-action", "inco"]
projectId:       <UltimateBaseApp>
type:            action
generic:         false

role:            Server Actions pour le référentiel Allergen (global). CRUD
                 réservé aux administrateurs, plus la liste utilisée par le
                 formulaire ingrédient et les badges. La table est initialement
                 peuplée par un seed manuel à partir de INCO_ALLERGENS ; ces
                 actions servent aux ajouts hors INCO (coriandre, etc.).

flow:            listAllergensAction → auth → prisma.allergen.findMany trié par
                 displayOrder. createAllergenAction → auth → schema → create →
                 revalidate. Le seed INCO reste la responsabilité du développeur.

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
exports:         ["listAllergensAction",
                  "createAllergenAction",
                  "updateAllergenAction",
                  "deleteAllergenAction"]
useBy:           []

userStories:     ["*en tant qu'administrateur je veux ajouter un allergène hors INCO (ex. coriandre) et le voir dans les badges"]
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
import { allergenSchema } from "@/lib/validations/ingredient";

export type ActionResult<T = void> =
  | { success: true; data: T }
  | { success: false; error: string; fieldErrors?: Record<string, string[]> };

async function requireUser() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) {
    throw new Error("Vous devez être connecté");
  }
  return session.user;
}

/**
 * Convertit les issues Zod v4 en Record<path, messages[]>.
 * Zod v4 type `issue.path` en PropertyKey[] (string | number | symbol) ;
 * on convertit chaque segment en string avant le join pour rester
 * compatible avec les noms de champs de formulaire.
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

export async function listAllergensAction() {
  try {
    await requireUser();
    return await prisma.allergen.findMany({
      orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
    });
  } catch {
    return [];
  }
}

export async function createAllergenAction(
  wslug: string,
  tslug: string,
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  const parsed = allergenSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: "Certains champs sont invalides",
      fieldErrors: zodToFieldErrors(parsed.error.issues),
    };
  }

  try {
    await requireUser();
    const created = await prisma.allergen.create({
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

export async function updateAllergenAction(
  wslug: string,
  tslug: string,
  id: string,
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  const parsed = allergenSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: "Certains champs sont invalides",
      fieldErrors: zodToFieldErrors(parsed.error.issues),
    };
  }

  try {
    await requireUser();
    await prisma.allergen.update({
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

export async function deleteAllergenAction(
  wslug: string,
  tslug: string,
  id: string,
): Promise<ActionResult> {
  try {
    await requireUser();
    await prisma.allergen.delete({ where: { id } });
    revalidatePath(`/business/workspace/${wslug}/teams/${tslug}/recipe`);
    return { success: true, data: undefined };
  } catch (error) {
    return { success: false, error: errorMessage(error) };
  }
}
