/*
path :           actions/recipe/actions.ts
tag :            ["recipe", "actions", "server-action"]
projectId :      <UltimateBaseApp>
type :           action
generic :        false

role :           5 Server Actions pour Recipe (scopées workspace).
                 - createRecipeAction(workspaceId, input)
                 - updateRecipeAction(id, workspaceId, input)
                 - deleteRecipeAction(id, workspaceId)
                 - reorderRecipesAction(workspaceId, items)
                 - importRecipesFromJsonAction(workspaceId, json) → ImportRecipeResult

userStories :    ["*en tant qu'utilisateur je veux CRUD mes recettes",
                  "*en tant qu'utilisateur je veux importer des recettes via JSON"]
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
  createRecipe,
  updateRecipe,
  deleteRecipe,
  reorderRecipes,
} from "@/lib/recipe/service";
import { importRecipesFromJson } from "@/lib/recipe/json-import";
import {
  createRecipeSchema,
  reorderRecipesSchema,
} from "@/lib/recipe/schemas";
import type { ActionResult } from "@/lib/types/action-result";
import type {
  ImportRecipeResult,
  RecipeRow,
} from "@/lib/recipe/types";

const listPath = (workspaceId: string) =>
  `/business/workspaces/${workspaceId}/recipes`;
const detailPath = (workspaceId: string, recipeId: string) =>
  `${listPath(workspaceId)}/${recipeId}`;

export async function createRecipeAction(
  workspaceId: string,
  input: unknown,
): Promise<ActionResult<RecipeRow>> {
  return toActionResult(async () => {
    const session = await getSession();
    if (!session) throw ActionError.unauthorized();

    const parsed = createRecipeSchema.safeParse(input);
    if (!parsed.success) {
      throw ActionError.invalidData(
        "Données invalides.",
        parsed.error.flatten().fieldErrors,
      );
    }

    const created = await createRecipe(workspaceId, parsed.data);
    revalidatePath(listPath(workspaceId));
    return created;
  });
}

export async function updateRecipeAction(
  recipeId: string,
  workspaceId: string,
  input: unknown,
): Promise<ActionResult<RecipeRow>> {
  return toActionResult(async () => {
    const session = await getSession();
    if (!session) throw ActionError.unauthorized();

    const parsed = createRecipeSchema.safeParse(input);
    if (!parsed.success) {
      throw ActionError.invalidData(
        "Données invalides.",
        parsed.error.flatten().fieldErrors,
      );
    }

    const updated = await updateRecipe(recipeId, workspaceId, parsed.data);
    revalidatePath(listPath(workspaceId));
    revalidatePath(detailPath(workspaceId, recipeId));
    return updated;
  });
}

export async function deleteRecipeAction(
  recipeId: string,
  workspaceId: string,
): Promise<ActionResult<void>> {
  return toActionResult(async () => {
    const session = await getSession();
    if (!session) throw ActionError.unauthorized();

    await deleteRecipe(recipeId, workspaceId);
    revalidatePath(listPath(workspaceId));
  });
}

export async function reorderRecipesAction(
  workspaceId: string,
  items: { id: string; displayOrder: number }[],
): Promise<ActionResult<void>> {
  return toActionResult(async () => {
    const session = await getSession();
    if (!session) throw ActionError.unauthorized();

    const parsed = reorderRecipesSchema.safeParse(items);
    if (!parsed.success) {
      throw ActionError.invalidData("Ordre invalide.");
    }

    await reorderRecipes(workspaceId, parsed.data);
    revalidatePath(listPath(workspaceId));
  });
}

export async function importRecipesFromJsonAction(
  workspaceId: string,
  json: unknown,
): Promise<ActionResult<ImportRecipeResult>> {
  return toActionResult(async () => {
    const session = await getSession();
    if (!session) throw ActionError.unauthorized();

    const result = await importRecipesFromJson(workspaceId, json);
    revalidatePath(listPath(workspaceId));
    return result;
  });
}