/*
path :           actions/ingredient/actions.ts
tag :            ["ingredient", "actions", "server-action", "json-import", "export", "reference", "batch"]
projectId :      <UltimateBaseApp>
type :           action
generic :        false

role :           8 Server Actions pour Ingredient.
                 - create/update/delete/reorder (CRUD workspace-scoped)
                 - upsertIngredientsFromJsonAction (array — rétrocompat)
                 - importIngredientsBatchAction : accepte objet batch
                   {allergens?, categories?, ingredients?} OU tableau.
                   Orchestre via importIngredientsBatch (service).
                 - exportIngredientsAction (names-based)
                 - exportIngredientReferencesAction (allergens + categories)
                 Toutes : session obligatoire, Zod parse, toActionResult.
                 RevalidatePath :
                   - ingredient list : toujours
                   - /superadmin/ingredient-categories : si categories importées
                   - /superadmin/allergens : si allergens importés

                 ⚠️ upsertIngredientsFromJsonAction et
                 importIngredientsBatchAction utilisent `.parse()` (pas
                 `.safeParse()`) car schéma z.array/z.union → fieldErrors
                 n'est pas un Record<string, string[]>. ZodError capté par
                 toActionResult.

flow :           client → action → service → revalidatePath → ActionResult.

ecosystem :      Ingredient = [...]
relatedFiles :   ["@/lib/ingredient/service.ts", "@/lib/ingredient/schemas.ts", "@/lib/ingredient/queries.ts", "@/lib/allergen/queries.ts", "@/lib/ingredient-category/queries.ts", "@/lib/errors/to-action-result.ts", "@/lib/errors/action-error.ts", "@/lib/auth/session.ts"]
imports :        ["next/cache", "@/lib/errors/to-action-result", "@/lib/errors/action-error", "@/lib/auth/session", "@/lib/ingredient/service", "@/lib/ingredient/schemas", "@/lib/ingredient/queries", "@/lib/allergen/queries", "@/lib/ingredient-category/queries", "@/lib/types/action-result", "@/lib/ingredient/types"]
exports :        ["createIngredientAction", "updateIngredientAction", "deleteIngredientAction", "reorderIngredientsAction", "upsertIngredientsFromJsonAction", "importIngredientsBatchAction", "exportIngredientsAction", "exportIngredientReferencesAction"]
useBy :          ["@/components/ingredient/IngredientForm.tsx", "@/components/ingredient/IngredientsView.tsx", "@/components/ingredient/IngredientJsonImportDialog.tsx"]

userStories :    ["*en tant qu'utilisateur je veux créer/modifier/supprimer/réordonner des ingrédients de mon workspace",
                  "*en tant qu'utilisateur je veux importer plusieurs ingrédients en masse via JSON",
                  "*en tant qu'utilisateur je veux importer allergènes + catégories + ingrédients en un seul JSON",
                  "*en tant qu'utilisateur je veux exporter mes ingrédients en JSON",
                  "*en tant qu'utilisateur je veux récupérer la liste des catégories/allergènes pour générer un JSON valide avec une IA"]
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
  upsertIngredientsFromJson,
  importIngredientsBatch,
} from "@/lib/ingredient/service";
import {
  createIngredientSchema,
  reorderIngredientsSchema,
  ingredientJsonArraySchema,
  ingredientBatchImportSchema,
} from "@/lib/ingredient/schemas";
import { getIngredientsByWorkspace } from "@/lib/ingredient/queries";
import { getAllAllergens } from "@/lib/allergen/queries";
import { getAllIngredientCategories } from "@/lib/ingredient-category/queries";
import type { ActionResult } from "@/lib/types/action-result";
import type {
  IngredientBatchImportResult,
  IngredientExportRow,
  IngredientImportResult,
  IngredientRef,
  IngredientRow,
} from "@/lib/ingredient/types";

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
    if (!parsed.success) throw ActionError.invalidData("Ordre invalide.");

    await reorderIngredients(workspaceId, parsed.data);
    revalidatePath(listPath(workspaceId));
  });
}

export async function upsertIngredientsFromJsonAction(
  workspaceId: string,
  rows: unknown,
): Promise<ActionResult<IngredientImportResult>> {
  return toActionResult(async () => {
    const session = await getSession();
    if (!session) throw ActionError.unauthorized();

    // ⚠️ `.parse()` — schéma z.array → fieldErrors n'est pas un Record.
    const parsed = ingredientJsonArraySchema.parse(rows);
    const result = await upsertIngredientsFromJson(workspaceId, parsed);
    revalidatePath(listPath(workspaceId));
    return result;
  });
}

/**
 * Batch import : allergènes + catégories + ingrédients (ou n'importe quel
 * sous-ensemble). Accepte un objet batch OU un tableau (rétrocompat).
 */
export async function importIngredientsBatchAction(
  workspaceId: string,
  input: unknown,
): Promise<ActionResult<IngredientBatchImportResult>> {
  return toActionResult(async () => {
    const session = await getSession();
    if (!session) throw ActionError.unauthorized();

    const parsed = ingredientBatchImportSchema.parse(input);
    const result = await importIngredientsBatch(workspaceId, parsed);

    revalidatePath(listPath(workspaceId));
    if (result.categories) {
      revalidatePath("/superadmin/ingredient-categories");
    }
    if (result.allergens) {
      revalidatePath("/superadmin/allergens");
    }

    return result;
  });
}

export async function exportIngredientsAction(
  workspaceId: string,
): Promise<ActionResult<IngredientExportRow[]>> {
  return toActionResult(async () => {
    const session = await getSession();
    if (!session) throw ActionError.unauthorized();

    const rows = await getIngredientsByWorkspace(workspaceId);
    return rows.map((r) => ({
      id: r.id,
      name: r.name,
      ...(r.description ? { description: r.description } : {}),
      unitPrice: Number(r.unitPrice),
      ...(r.defaultUnit ? { defaultUnit: r.defaultUnit } : {}),
      categoryIds: r.categories.map((c) => c.id),
      allergenIds: r.allergens.map((a) => a.id),
      categoryNames: r.categories.map((c) => c.name),
      allergenNames: r.allergens.map((a) => a.name),
    }));
  });
}

export async function exportIngredientReferencesAction(): Promise<
  ActionResult<{ allergens: IngredientRef[]; categories: IngredientRef[] }>
> {
  return toActionResult(async () => {
    const session = await getSession();
    if (!session) throw ActionError.unauthorized();

    const [allergens, categories] = await Promise.all([
      getAllAllergens(),
      getAllIngredientCategories(),
    ]);

    return {
      allergens: allergens.map((a) => ({ id: a.id, name: a.name })),
      categories: categories.map((c) => ({ id: c.id, name: c.name })),
    };
  });
}


/*
Error: Module '"@/lib/ingredient/service"' has no exported member 'importIngredientsBatch'.
Error: Module '"@/lib/ingredient/schemas"' has no exported member 'ingredientBatchImportSchema'.
Error: '"@/lib/ingredient/types"' has no exported member named 'IngredientBatchImportResult'. Did you mean 'IngredientImportResult'?



*/