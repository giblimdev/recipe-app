/*
path :           lib/ingredient/service.ts
tag :            ["ingredient", "service", "transaction", "helper", "json-import", "batch"]
projectId :      <UltimateBaseApp>
type :           helper
generic :        false

role :           Logique métier Ingredient (strictement scopée workspace).
                 - createIngredient / updateIngredient / deleteIngredient /
                   reorderIngredients (inchangés)
                 - upsertIngredientsFromJson : import transactionnel.
                   ⚡ Optimisation P2028 (timeout 5s) :
                     - AVANT la transaction : précharge ALL categories, ALL
                       allergènes, ALL ingrédients du workspace (3 requêtes
                       au total) → Maps en mémoire.
                     - DANS la transaction : 0 requête de résolution. Chaque
                       ligne = 1 create ou 1 update. 22 lignes = 22 requêtes
                       → ~2-3 s au lieu de 8+ s.
                     - Transaction timeout augmenté à 15 s (marge Neon).
                   Résolution robuste :
                     1) IDs fournis → validés (Map lookup, 0 requête). IDs
                        inexistants ignorés (warning console, pas de P2003).
                     2) Noms fournis → résolus (Map lookup, insensible casse).
                     3) Union des IDs valides + IDs résolus par noms.
                     4) Si AUCUN ID valide ET des noms inconnus → erreur
                        claire listant les valeurs acceptées.
                 - importIngredientsBatch : orchestre allergènes → catégories
                   → ingrédients.

                 ⚠️ Fix P2003 : IDs obsolètes ignorés (fallback noms).
                 ⚠️ Fix P2028 : préchargement + timeout 15s.
                 ⚠️ defaultUnit : cast `as Unit | null`.
                 ⚠️ getPrisma() : import dynamique (randomBytes PrismaNeon).

flow :           appelé uniquement par actions/ingredient/actions.ts.

ecosystem :      Ingredient = [...]
relatedFiles :   ["@/lib/ingredient/types.ts", "@/lib/ingredient/schemas.ts", "@/lib/allergen/service.ts", "@/lib/ingredient-category/json-import.ts", "@/lib/errors/action-error.ts", "@/lib/db.ts"]
imports :        ["@/lib/errors/action-error", "@/lib/ingredient/types", "@/lib/ingredient/schemas", "@/lib/allergen/service", "@/lib/ingredient-category/json-import", "@/lib/generated/prisma/client"]
exports :        ["createIngredient", "updateIngredient", "deleteIngredient", "reorderIngredients", "upsertIngredientsFromJson", "importIngredientsBatch"]
useBy :          ["@/actions/ingredient/actions.ts"]

userStories :    ["*en tant qu'utilisateur je veux importer plusieurs ingrédients en masse",
                  "*en tant qu'IA je veux générer un JSON avec des noms plutôt que des UUIDs",
                  "*en tant qu'utilisateur je veux importer allergènes + catégories + ingrédients en un seul batch",
                  "*en tant qu'utilisateur je veux un message d'erreur CLAIR quand un nom ou ID est invalide",
                  "*en tant qu'utilisateur je veux que les IDs obsolètes n'empêchent pas l'import",
                  "*en tant qu'utilisateur je veux que l'import de 22 ingrédients ne timeout pas (Neon 5s → 15s)"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

import type { Unit } from "@/lib/generated/prisma/client";
import { ActionError } from "@/lib/errors/action-error";
import type {
  CreateIngredientInput,
  IngredientBatchImportResult,
  IngredientImportResult,
  IngredientRow,
  UpdateIngredientInput,
} from "@/lib/ingredient/types";
import type {
  IngredientBatchImport,
  IngredientImportRow,
} from "@/lib/ingredient/schemas";
import { upsertAllergensFromJson } from "@/lib/allergen/service";
import { upsertIngredientCategoriesFromJson } from "@/lib/ingredient-category/json-import";

// Helper : charge le client Prisma dynamiquement.
async function getPrisma() {
  const { prisma } = await import("@/lib/db");
  return prisma;
}

/* ------------------------------------------------------------------ */
/* CRUD existant (inchangé)                                            */
/* ------------------------------------------------------------------ */

export async function createIngredient(
  workspaceId: string,
  input: CreateIngredientInput,
): Promise<IngredientRow> {
  const prisma = await getPrisma();

  const maxOrder = await prisma.ingredient.aggregate({
    where: { workspaceId },
    _max: { displayOrder: true },
  });
  const nextOrder = (maxOrder._max.displayOrder ?? -1) + 1;

  const created = await prisma.ingredient.create({
    data: {
      workspaceId,
      name: input.name,
      description: input.description?.trim() || null,
      defaultUnit: (input.defaultUnit ?? null) as Unit | null,
      unitPrice: input.unitPrice,
      displayOrder: nextOrder,
      allergens: {
        connect: input.allergenIds.map((id) => ({ id })),
      },
      ingredientCategories: {
        connect: input.categoryIds.map((id) => ({ id })),
      },
    },
    include: {
      allergens: { select: { id: true, name: true } },
      ingredientCategories: { select: { id: true, name: true } },
    },
  });

  return {
    id: created.id,
    workspaceId,
    name: created.name,
    description: created.description,
    imageUrl: created.imageUrl,
    displayOrder: created.displayOrder,
    defaultUnit: created.defaultUnit,
    unitPrice: created.unitPrice.toString(),
    createdAt: created.createdAt,
    updatedAt: created.updatedAt,
    allergens: created.allergens,
    categories: created.ingredientCategories,
  };
}

export async function updateIngredient(
  id: string,
  workspaceId: string,
  input: UpdateIngredientInput,
): Promise<IngredientRow> {
  const prisma = await getPrisma();

  const existing = await prisma.ingredient.findUnique({
    where: { id },
    select: { workspaceId: true },
  });
  if (!existing) throw ActionError.notFound("Ingrédient introuvable.");
  if (existing.workspaceId !== workspaceId) {
    throw ActionError.crossWorkspace(
      "Cet ingrédient appartient à un autre workspace.",
    );
  }

  const updated = await prisma.ingredient.update({
    where: { id },
    data: {
      name: input.name,
      description: input.description?.trim() || null,
      defaultUnit: (input.defaultUnit ?? null) as Unit | null,
      unitPrice: input.unitPrice,
      allergens: { set: input.allergenIds.map((id) => ({ id })) },
      ingredientCategories: {
        set: input.categoryIds.map((id) => ({ id })),
      },
    },
    include: {
      allergens: { select: { id: true, name: true } },
      ingredientCategories: { select: { id: true, name: true } },
    },
  });

  return {
    id: updated.id,
    workspaceId,
    name: updated.name,
    description: updated.description,
    imageUrl: updated.imageUrl,
    displayOrder: updated.displayOrder,
    defaultUnit: updated.defaultUnit,
    unitPrice: updated.unitPrice.toString(),
    createdAt: updated.createdAt,
    updatedAt: updated.updatedAt,
    allergens: updated.allergens,
    categories: updated.ingredientCategories,
  };
}

export async function deleteIngredient(
  id: string,
  workspaceId: string,
): Promise<void> {
  const prisma = await getPrisma();

  const existing = await prisma.ingredient.findUnique({
    where: { id },
    select: { workspaceId: true },
  });
  if (!existing) throw ActionError.notFound("Ingrédient introuvable.");
  if (existing.workspaceId !== workspaceId) {
    throw ActionError.crossWorkspace(
      "Cet ingrédient appartient à un autre workspace.",
    );
  }

  await prisma.ingredient.delete({ where: { id } });
}

export async function reorderIngredients(
  workspaceId: string,
  items: { id: string; displayOrder: number }[],
): Promise<void> {
  const prisma = await getPrisma();

  const ids = items.map((i) => i.id);
  const owned = await prisma.ingredient.count({
    where: { id: { in: ids }, workspaceId },
  });
  if (owned !== ids.length) {
    throw ActionError.crossWorkspace(
      "Un ou plusieurs ingrédients n'appartiennent pas à ce workspace.",
    );
  }

  await prisma.$transaction(
    items.map((item) =>
      prisma.ingredient.update({
        where: { id: item.id },
        data: { displayOrder: item.displayOrder },
      }),
    ),
  );
}

/* ------------------------------------------------------------------ */
/* Résolution référentiels — PURE (0 requête DB, Maps en mémoire)      */
/* ------------------------------------------------------------------ */

type RefEntry = { id: string; name: string };

/**
 * Résout un ensemble de référentiels (IDs + noms) vers des IDs valides,
 * en utilisant UNIQUEMENT des Maps préchargées (aucune requête DB).
 * Utilisé dans la transaction → plus de findMany par ligne (fix P2028).
 *
 * Ordre de priorité :
 *   1) IDs fournis → validés contre `allRefs.byId` (Map). IDs inexistants
 *      ignorés (warning, pas de crash FK P2003).
 *   2) Noms fournis → résolus insensible casse via `allRefs.byLowerName`.
 *   3) Union des IDs valides + IDs résolus par noms.
 *   4) Si AUCUN ID valide ET des noms inconnus → erreur claire.
 *   5) Si AUCUN ID valide ET que des IDs fournis tous invalides (sans noms)
 *      → erreur claire.
 */
function resolveReferencesPure(
  kind: "catégorie" | "allergène",
  allRefs: { byId: Map<string, RefEntry>; byLowerName: Map<string, RefEntry> },
  ids: string[] | undefined,
  names: string[] | undefined,
): { ids: string[]; warnings: string[] } {
  const result = new Set<string>();
  const warnings: string[] = [];

  // Étape 1 : valider les IDs fournis (Map lookup, 0 requête)
  if (ids && ids.length > 0) {
    for (const id of ids) {
      if (allRefs.byId.has(id)) {
        result.add(id);
      } else {
        warnings.push(`ID ${kind} inconnu ignoré : ${id}`);
      }
    }
  }

  // Étape 2 : résoudre les noms (Map lookup insensible casse, 0 requête)
  if (names && names.length > 0) {
    const unknown: string[] = [];
    for (const raw of names) {
      const match = allRefs.byLowerName.get(raw.toLowerCase());
      if (match) {
        result.add(match.id);
      } else {
        unknown.push(raw);
      }
    }

    // Erreur seulement si AUCUN ID valide ET des noms inconnus
    if (unknown.length > 0 && result.size === 0) {
      const available = Array.from(allRefs.byLowerName.values())
        .map((r) => r.name)
        .sort((a, b) => a.localeCompare(b, "fr"))
        .join(", ");
      throw ActionError.invalidData(
        `${kind.charAt(0).toUpperCase() + kind.slice(1)} inconnue(s) : ${unknown.join(", ")}. ` +
          `Valeurs acceptées : ${available || "(aucune)"}`,
      );
    }

    for (const u of unknown) {
      warnings.push(`${kind} inconnue ignorée : ${u}`);
    }
  }

  // Étape 3 : cas rare — IDs fournis tous invalides, aucun nom fourni
  if (
    result.size === 0 &&
    ids &&
    ids.length > 0 &&
    (!names || names.length === 0)
  ) {
    throw ActionError.invalidData(
      `Aucun ID ${kind} valide parmi : ${ids.join(", ")}`,
    );
  }

  return { ids: Array.from(result), warnings };
}

/* ------------------------------------------------------------------ */
/* Import JSON en masse                                                */
/* ------------------------------------------------------------------ */

/**
 * Import transactionnel de plusieurs ingrédients.
 *
 * ⚡ Optimisation P2028 (timeout transaction 5s) :
 *   - Précharge ALL categories + ALL allergènes + ALL ingrédients du
 *     workspace AVANT la transaction (3 requêtes).
 *   - Dans la transaction : 0 requête de résolution (Maps en mémoire).
 *     Chaque ligne = 1 create ou 1 update.
 *   - Transaction timeout 15s (marge Neon).
 *
 * Résolution robuste (IDs obsolètes ignorés, fallback noms) via
 * resolveReferencesPure.
 */
export async function upsertIngredientsFromJson(
  workspaceId: string,
  rows: IngredientImportRow[],
): Promise<IngredientImportResult> {
  const prisma = await getPrisma();

  // 1. PRÉCHARGEMENT hors transaction (3 requêtes parallèles)
  const [existing, allCategories, allAllergens, maxOrderAgg] =
    await Promise.all([
      prisma.ingredient.findMany({
        where: { workspaceId },
        include: {
          allergens: { select: { id: true } },
          ingredientCategories: { select: { id: true } },
        },
      }),
      prisma.ingredientCategory.findMany({
        select: { id: true, name: true },
      }),
      prisma.allergen.findMany({ select: { id: true, name: true } }),
      prisma.ingredient.aggregate({
        where: { workspaceId },
        _max: { displayOrder: true },
      }),
    ]);

  const byId = new Map(existing.map((i) => [i.id, i]));
  const byName = new Map(existing.map((i) => [i.name, i]));

  const catRefs = {
    byId: new Map(allCategories.map((c) => [c.id, c])),
    byLowerName: new Map(
      allCategories.map((c) => [c.name.toLowerCase(), c]),
    ),
  };
  const algRefs = {
    byId: new Map(allAllergens.map((a) => [a.id, a])),
    byLowerName: new Map(
      allAllergens.map((a) => [a.name.toLowerCase(), a]),
    ),
  };

  let nextOrder = (maxOrderAgg._max.displayOrder ?? -1) + 1;

  let created = 0;
  let updated = 0;
  let unchanged = 0;

  // 2. Transaction : uniquement create/update (0 requête de résolution)
  await prisma.$transaction(
    async (tx) => {
      for (const row of rows) {
        // Résolution PURE (Maps en mémoire, 0 requête)
        const catRes = resolveReferencesPure(
          "catégorie",
          catRefs,
          row.categoryIds,
          row.categoryNames,
        );
        const algRes = resolveReferencesPure(
          "allergène",
          algRefs,
          row.allergenIds,
          row.allergenNames,
        );

        for (const w of [...catRes.warnings, ...algRes.warnings]) {
          console.warn(`[ingredient-import] ${row.name} → ${w}`);
        }

        const finalCategoryIds = catRes.ids;
        const finalAllergenIds = algRes.ids;

        const defaultUnit = (row.defaultUnit ?? null) as Unit | null;
        const description = row.description?.trim() || null;

        const existingRow =
          (row.id ? byId.get(row.id) : undefined) ?? byName.get(row.name);

        if (existingRow) {
          const sameName = existingRow.name === row.name;
          const sameDesc =
            (existingRow.description ?? null) === description;
          const samePrice = Number(existingRow.unitPrice) === row.unitPrice;
          const sameUnit = existingRow.defaultUnit === defaultUnit;
          const sameCategories =
            existingRow.ingredientCategories.length ===
              finalCategoryIds.length &&
            existingRow.ingredientCategories.every((c) =>
              finalCategoryIds.includes(c.id),
            );
          const sameAllergens =
            existingRow.allergens.length === finalAllergenIds.length &&
            existingRow.allergens.every((a) =>
              finalAllergenIds.includes(a.id),
            );

          if (
            sameName &&
            sameDesc &&
            samePrice &&
            sameUnit &&
            sameCategories &&
            sameAllergens
          ) {
            unchanged++;
            continue;
          }

          await tx.ingredient.update({
            where: { id: existingRow.id },
            data: {
              name: row.name,
              description,
              unitPrice: row.unitPrice,
              defaultUnit,
              allergens: { set: finalAllergenIds.map((id) => ({ id })) },
              ingredientCategories: {
                set: finalCategoryIds.map((id) => ({ id })),
              },
            },
          });
          updated++;
        } else {
          await tx.ingredient.create({
            data: {
              workspaceId,
              name: row.name,
              description,
              unitPrice: row.unitPrice,
              defaultUnit,
              displayOrder: nextOrder++,
              allergens: {
                connect: finalAllergenIds.map((id) => ({ id })),
              },
              ingredientCategories: {
                connect: finalCategoryIds.map((id) => ({ id })),
              },
            },
          });
          created++;
        }
      }
    },
    {
      // Marge de sécurité Neon : 15s au lieu de 5s par défaut
      timeout: 15_000,
      maxWait: 5_000,
    },
  );

  return { created, updated, unchanged };
}

/* ------------------------------------------------------------------ */
/* Batch orchestrateur — allergènes → catégories → ingrédients         */
/* ------------------------------------------------------------------ */

export async function importIngredientsBatch(
  workspaceId: string,
  batch: IngredientBatchImport,
): Promise<IngredientBatchImportResult> {
  const result: IngredientBatchImportResult = {};

  if (batch.allergens && batch.allergens.length > 0) {
    result.allergens = await upsertAllergensFromJson(batch.allergens);
  }

  if (batch.categories && batch.categories.length > 0) {
    result.categories = await upsertIngredientCategoriesFromJson(
      batch.categories,
    );
  }

  if (batch.ingredients && batch.ingredients.length > 0) {
    result.ingredients = await upsertIngredientsFromJson(
      workspaceId,
      batch.ingredients,
    );
  }

  return result;
}