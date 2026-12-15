/*
path :           actions/ingredient-category/actions.ts
tag :            ["ingredient-category", "actions", "server-action"]
projectId :      <UltimateBaseApp>
type :           action
generic :        false

role :           4 Server Actions pour IngredientCategory.
                 - createIngredientCategoryAction
                 - updateIngredientCategoryAction
                 - deleteIngredientCategoryAction
                 - reorderIngredientCategoriesAction
                 Toutes wrappées par toActionResult, session obligatoire,
                 revalidatePath("/superadmin/ingredient-categories") + detail
                 pour update/delete.

flow :           client → action → service → revalidatePath → ActionResult.

ecosystem :      IngredientCategory = [...]
relatedFiles :   ["@/lib/ingredient-category/service.ts", "@/lib/errors/to-action-result.ts", "@/lib/errors/action-error.ts", "@/lib/auth/session.ts"]
imports :        ["next/cache", "@/lib/errors/to-action-result", "@/lib/errors/action-error", "@/lib/auth/session", "@/lib/ingredient-category/service", "@/lib/ingredient-category/schemas", "@/lib/types/action-result", "@/lib/ingredient-category/types"]
exports :        ["createIngredientCategoryAction", "updateIngredientCategoryAction", "deleteIngredientCategoryAction", "reorderIngredientCategoriesAction"]
useBy :          ["@/components/ingredient-category/FormIngredientCategory.tsx", "@/components/ingredient-category/IngredientCategoriesView.tsx", "@/components/ingredient-category/IngredientCategoryDetailView.tsx"]

userStories :    ["*en tant que super admin je veux créer/modifier/supprimer/réordonner des catégories"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use server";

import { revalidatePath } from "next/cache";
import { toActionResult } from "@/lib/errors/to-action-result";
import { ActionError } from "@/lib/errors/action-error";
import { getSession } from "@/lib/auth/session";
import {
  createIngredientCategory,
  updateIngredientCategory,
  deleteIngredientCategory,
  reorderIngredientCategories,
} from "@/lib/ingredient-category/service";
import {
  createIngredientCategorySchema,
  reorderIngredientCategoriesSchema,
} from "@/lib/ingredient-category/schemas";
import type { ActionResult } from "@/lib/types/action-result";
import type { IngredientCategoryRow } from "@/lib/ingredient-category/types";

const LIST_PATH = "/superadmin/ingredient-categories";
const detailPath = (id: string) => `${LIST_PATH}/${id}`;

export async function createIngredientCategoryAction(input: {
  name: string;
  description?: string;
}): Promise<ActionResult<IngredientCategoryRow>> {
  return toActionResult(async () => {
    const session = await getSession();
    if (!session) throw ActionError.unauthorized();

    const parsed = createIngredientCategorySchema.safeParse(input);
    if (!parsed.success) {
      throw ActionError.invalidData(
        "Données invalides.",
        parsed.error.flatten().fieldErrors,
      );
    }

    const created = await createIngredientCategory(parsed.data);
    revalidatePath(LIST_PATH);
    return created;
  });
}

export async function updateIngredientCategoryAction(
  id: string,
  input: { name: string; description?: string },
): Promise<ActionResult<IngredientCategoryRow>> {
  return toActionResult(async () => {
    const session = await getSession();
    if (!session) throw ActionError.unauthorized();

    const parsed = createIngredientCategorySchema.safeParse(input);
    if (!parsed.success) {
      throw ActionError.invalidData(
        "Données invalides.",
        parsed.error.flatten().fieldErrors,
      );
    }

    const updated = await updateIngredientCategory(id, parsed.data);
    revalidatePath(LIST_PATH);
    revalidatePath(detailPath(id));
    return updated;
  });
}

export async function deleteIngredientCategoryAction(
  id: string,
): Promise<ActionResult<void>> {
  return toActionResult(async () => {
    const session = await getSession();
    if (!session) throw ActionError.unauthorized();

    await deleteIngredientCategory(id);
    revalidatePath(LIST_PATH);
  });
}

export async function reorderIngredientCategoriesAction(
  items: { id: string; displayOrder: number }[],
): Promise<ActionResult<void>> {
  return toActionResult(async () => {
    const session = await getSession();
    if (!session) throw ActionError.unauthorized();

    const parsed = reorderIngredientCategoriesSchema.safeParse(items);
    if (!parsed.success) {
      throw ActionError.invalidData("Ordre invalide.");
    }

    await reorderIngredientCategories(parsed.data);
    revalidatePath(LIST_PATH);
  });
}