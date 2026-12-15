/*
path :           actions/ingredient/actions.ts
tag :            ["ingredient", "actions", "server-action"]
projectId :      <UltimateBaseApp>
type :           action
generic :        false

role :           4 Server Actions pour Ingredient, scopées workspace.
                 - createIngredientAction(workspaceId, input)
                 - updateIngredientAction(id, workspaceId, input)
                 - deleteIngredientAction(id, workspaceId)
                 - reorderIngredientsAction(workspaceId, items)
                 Toutes : session obligatoire, validate Zod, toActionResult,
                 revalidatePath liste + détail (pour update/delete).

flow :           client → action → service → revalidatePath → ActionResult.

ecosystem :      Ingredient = [...]
relatedFiles :   ["@/lib/ingredient/service.ts", "@/lib/errors/to-action-result.ts", "@/lib/errors/action-error.ts", "@/lib/auth/session.ts"]
imports :        ["next/cache", "@/lib/errors/to-action-result", "@/lib/errors/action-error", "@/lib/auth/session", "@/lib/ingredient/service", "@/lib/ingredient/schemas", "@/lib/types/action-result", "@/lib/ingredient/types"]
exports :        ["createIngredientAction", "updateIngredientAction", "deleteIngredientAction", "reorderIngredientsAction"]
useBy :          ["@/components/ingredient/IngredientForm.tsx", "@/components/ingredient/IngredientsView.tsx"]

userStories :    ["*en tant qu'utilisateur je veux créer/modifier/supprimer/réordonner des ingrédients de mon workspace"]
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
  createIngredient,
  updateIngredient,
  deleteIngredient,
  reorderIngredients,
} from "@/lib/ingredient/service";
import {
  createIngredientSchema,
  reorderIngredientsSchema,
} from "@/lib/ingredient/schemas";
import type { ActionResult } from "@/lib/types/action-result";
import type { IngredientRow } from "@/lib/ingredient/types";

const listPath = (workspaceId: string) =>
  `/business/workspaces/${workspaceId}/ingredients`;
const detailPath = (workspaceId: string, ingredientId: string) =>
  `${listPath(workspaceId)}/${ingredientId}`;

export async function createIngredientAction(
  workspaceId: string,
  input: unknown,
): Promise<ActionResult<IngredientRow>> {
  return toActionResult(async () => {
    const session = await getSession();
    if (!session) throw ActionError.unauthorized();

    const parsed = createIngredientSchema.safeParse(input);
    if (!parsed.success) {
      throw ActionError.invalidData(
        "Données invalides.",
        parsed.error.flatten().fieldErrors,
      );
    }

    const created = await createIngredient(workspaceId, parsed.data);
    revalidatePath(listPath(workspaceId));
    return created;
  });
}

export async function updateIngredientAction(
  id: string,
  workspaceId: string,
  input: unknown,
): Promise<ActionResult<IngredientRow>> {
  return toActionResult(async () => {
    const session = await getSession();
    if (!session) throw ActionError.unauthorized();

    const parsed = createIngredientSchema.safeParse(input);
    if (!parsed.success) {
      throw ActionError.invalidData(
        "Données invalides.",
        parsed.error.flatten().fieldErrors,
      );
    }

    const updated = await updateIngredient(id, workspaceId, parsed.data);
    revalidatePath(listPath(workspaceId));
    revalidatePath(detailPath(workspaceId, id));
    return updated;
  });
}

export async function deleteIngredientAction(
  id: string,
  workspaceId: string,
): Promise<ActionResult<void>> {
  return toActionResult(async () => {
    const session = await getSession();
    if (!session) throw ActionError.unauthorized();

    await deleteIngredient(id, workspaceId);
    revalidatePath(listPath(workspaceId));
  });
}

export async function reorderIngredientsAction(
  workspaceId: string,
  items: { id: string; displayOrder: number }[],
): Promise<ActionResult<void>> {
  return toActionResult(async () => {
    const session = await getSession();
    if (!session) throw ActionError.unauthorized();

    const parsed = reorderIngredientsSchema.safeParse(items);
    if (!parsed.success) {
      throw ActionError.invalidData("Ordre invalide.");
    }

    await reorderIngredients(workspaceId, parsed.data);
    revalidatePath(listPath(workspaceId));
  });
}