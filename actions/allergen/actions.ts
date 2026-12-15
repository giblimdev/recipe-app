/*
path :           actions/allergen/actions.ts
tag :            ["allergen", "actions", "server-action", "mutation"]
projectId :      <UltimateBaseApp>
type :           action
generic :        false

role :           Server Actions du module Allergen. 5 actions :
                 createAllergenAction, updateAllergenAction, deleteAllergenAction,
                 reorderAllergensAction, upsertAllergensFromJsonAction.
                 Chacune vérifie la session (V1 : pas de contrôle de rôle
                 plateforme — V2 : guard à ajouter), valide l'entrée Zod,
                 appelle le service et revalidatePath("/superadmin/allergens").
                 upsertAllergensFromJsonAction retourne {created, updated,
                 unchanged} pour feedback UX.

flow :           Client → Server Action → getSession() → Zod → service →
                 revalidatePath → ActionResult<T>.

ecosystem :      Allergen = [
                   "@/actions/allergen/actions.ts",
                   "@/app/superadmin/allergens/page.tsx",
                   "@/app/superadmin/layout.tsx",
                   "@/components/allergen/AllergenGrid.tsx",
                   "@/components/allergen/AllergenJsonManager.tsx",
                   "@/components/allergen/AllergenList.tsx",
                   "@/components/allergen/FormAllergen.tsx",
                   "@/lib/allergen/queries.ts",
                   "@/lib/allergen/schemas.ts",
                   "@/lib/allergen/service.ts",
                   "@/lib/allergen/types.ts",
                 ]
relatedFiles :   ["@/lib/allergen/service.ts", "@/lib/allergen/schemas.ts", "@/lib/auth/session.ts", "@/lib/errors/to-action-result.ts"]
imports :        [
                   "next/cache",
                   "@/lib/auth/session",
                   "@/lib/errors/action-error",
                   "@/lib/errors/to-action-result",
                   "@/lib/types/action-result",
                   "@/lib/validations/common",
                   "@/lib/allergen/schemas",
                   "@/lib/allergen/service",
                 ]
 exports :        [
                    "createAllergenAction",
                    "updateAllergenAction",
                    "deleteAllergenAction",
                    "reorderAllergensAction",
                    "importAllergensAction",
+                   "exportAllergensAction",
                  ]
useBy :          ["@/components/allergen/FormAllergen.tsx", "@/components/allergen/AllergenList.tsx", "@/components/allergen/AllergenGrid.tsx", "@/components/allergen/AllergenJsonManager.tsx"]

userStories :    ["*en tant qu'admin je veux CRUD + import JSON + réordonner les allergènes depuis l'interface"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use server";

import { revalidatePath } from "next/cache";
import { getSession } from "@/lib/auth/session";
import { ActionError } from "@/lib/errors/action-error";
import { toActionResult } from "@/lib/errors/to-action-result";
import type { ActionResult } from "@/lib/types/action-result";
import { reorderSchema } from "@/lib/validations/common";
import {
  createAllergenSchema,
  updateAllergenSchema,
  allergenJsonArraySchema,
} from "@/lib/allergen/schemas";
import {
  createAllergen,
  updateAllergen,
  deleteAllergen,
  reorderAllergens,
  upsertAllergensFromJson,
} from "@/lib/allergen/service";
import type {
  AllergenImportResult,
  AllergenRow,
} from "@/lib/allergen/types";

const ADMIN_PATH = "/superadmin/allergens";

export async function createAllergenAction(
  input: unknown,
): Promise<ActionResult<AllergenRow>> {
  return toActionResult(async () => {
    const session = await getSession();
    if (!session) throw ActionError.unauthorized();

    const parsed = createAllergenSchema.parse(input);
    const row = await createAllergen({
      name: parsed.name,
      description: parsed.description,
    });
    revalidatePath(ADMIN_PATH);
    return row;
  });
}

export async function updateAllergenAction(
  id: string,
  input: unknown,
): Promise<ActionResult<AllergenRow>> {
  return toActionResult(async () => {
    const session = await getSession();
    if (!session) throw ActionError.unauthorized();

    if (!id || typeof id !== "string") {
      throw ActionError.invalidData("Identifiant requis");
    }

    const parsed = updateAllergenSchema.parse(input);
    const row = await updateAllergen(id, parsed);
    revalidatePath(ADMIN_PATH);
    return row;
  });
}

export async function deleteAllergenAction(
  id: string,
): Promise<ActionResult<void>> {
  return toActionResult(async () => {
    const session = await getSession();
    if (!session) throw ActionError.unauthorized();

    if (!id || typeof id !== "string") {
      throw ActionError.invalidData("Identifiant requis");
    }

    await deleteAllergen(id);
    revalidatePath(ADMIN_PATH);
    return undefined;
  });
}

export async function reorderAllergensAction(
  items: unknown,
): Promise<ActionResult<void>> {
  return toActionResult(async () => {
    const session = await getSession();
    if (!session) throw ActionError.unauthorized();

    const parsed = reorderSchema.parse(items);
    await reorderAllergens(parsed);
    revalidatePath(ADMIN_PATH);
    return undefined;
  });
}

export async function upsertAllergensFromJsonAction(
  rows: unknown,
): Promise<ActionResult<AllergenImportResult>> {
  return toActionResult(async () => {
    const session = await getSession();
    if (!session) throw ActionError.unauthorized();

    const parsed = allergenJsonArraySchema.parse(rows);
    const result = await upsertAllergensFromJson(parsed);
    revalidatePath(ADMIN_PATH);
    return result;
  });
}
// ------------------------------------------------------------
// EXPORT — Allergènes (utilisé par AllergenJsonManager)
// ------------------------------------------------------------
export async function exportAllergensAction(): Promise<
  ActionResult<
    {
      id: string;
      name: string;
      description?: string;
      displayOrder: number;
    }[]
  >
> {
  return toActionResult(async () => {
    const session = await getSession();
    if (!session) throw ActionError.unauthorized();

    const { getAllAllergens } = await import("@/lib/allergen/queries");
    const rows = await getAllAllergens();

    return rows.map((r) => ({
      id: r.id,
      name: r.name,
      ...(r.description ? { description: r.description } : {}),
      displayOrder: r.displayOrder,
    }));
  });
}