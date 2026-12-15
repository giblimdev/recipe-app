/*
path :           lib/allergen/service.ts
tag :            ["allergen", "service", "prisma", "transaction", "mutation", "json"]
projectId :      <UltimateBaseApp>
type :           helper
generic :        false

role :           Mutations métier Allergen. CRUD + reorder + import JSON
                 incrémental (upsert par id, upsert par name en fallback si id
                 absent et name déjà connu → erreur explicite pour éviter les
                 surprises). deleteAllergen refuse si des ingrédients
                 l'utilisent → CONFLICT. upsertAllergensFromJson s'exécute en
                 TRANSACTION unique, refuse doublons d'ids/noms, refuse
                 conflits de noms, ne supprime jamais les allergènes absents
                 du JSON (incrémental).

                 Convention d'import :
                 - id fourni + existe en DB → UPDATE (name, description,
                   displayOrder si fourni). Conflit de name → erreur.
                 - id fourni + n'existe pas → CREATE avec cet id.
                 - id absent → CREATE avec id auto. Nom déjà pris → erreur
                   explicite (« Fournissez l'id pour mettre à jour »).

flow :           Server Action → parse Zod → service → prisma.$transaction →
                 ActionResult.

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
relatedFiles :   ["@/lib/allergen/types.ts", "@/lib/db.ts", "@/lib/errors/action-error.ts"]
imports :        ["@/lib/db", "@/lib/errors/action-error", "@/lib/allergen/types"]
exports :        [
                   "createAllergen",
                   "updateAllergen",
                   "deleteAllergen",
                   "reorderAllergens",
                   "upsertAllergensFromJson",
                 ]
useBy :          ["@/actions/allergen/actions.ts"]

userStories :    ["*en tant qu'admin je veux créer/modifier/supprimer des allergènes",
                  "*en tant qu'admin je veux réorganiser les allergènes par glisser-déposer",
                  "*en tant qu'admin je veux importer une liste JSON en upsert incrémental"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

import { prisma } from "@/lib/db";
import { ActionError } from "@/lib/errors/action-error";
import type {
  AllergenImportResult,
  AllergenJsonRow,
  AllergenRow,
  CreateAllergenInput,
  UpdateAllergenInput,
} from "@/lib/allergen/types";

const INCLUDE_COUNT = { _count: { select: { ingredients: true } } } as const;

function toRow(raw: {
  id: string;
  name: string;
  description: string | null;
  displayOrder: number;
  createdAt: Date;
  updatedAt: Date;
  _count: { ingredients: number };
}): AllergenRow {
  return {
    id: raw.id,
    name: raw.name,
    description: raw.description,
    displayOrder: raw.displayOrder,
    createdAt: raw.createdAt,
    updatedAt: raw.updatedAt,
    ingredientCount: raw._count.ingredients,
  };
}

export async function createAllergen(
  input: CreateAllergenInput,
): Promise<AllergenRow> {
  const name = input.name.trim();
  if (!name) throw ActionError.invalidData("Nom requis");

  const existing = await prisma.allergen.findUnique({ where: { name } });
  if (existing) {
    throw ActionError.conflict(`Un allergène nommé « ${name} » existe déjà`);
  }

  const maxRow = await prisma.allergen.aggregate({
    _max: { displayOrder: true },
  });
  const nextOrder = (maxRow._max.displayOrder ?? -1) + 1;

  const created = await prisma.allergen.create({
    data: {
      name,
      description: input.description?.trim() || null,
      displayOrder: nextOrder,
    },
    include: INCLUDE_COUNT,
  });

  return toRow(created);
}

export async function updateAllergen(
  id: string,
  input: UpdateAllergenInput,
): Promise<AllergenRow> {
  const current = await prisma.allergen.findUnique({ where: { id } });
  if (!current) throw ActionError.notFound("Allergène introuvable");

  const data: { name?: string; description?: string | null } = {};

  if (input.name !== undefined) {
    const trimmed = input.name.trim();
    if (!trimmed) throw ActionError.invalidData("Nom requis");
    if (trimmed !== current.name) {
      const conflict = await prisma.allergen.findUnique({
        where: { name: trimmed },
      });
      if (conflict) {
        throw ActionError.conflict(`Un allergène nommé « ${trimmed} » existe déjà`);
      }
    }
    data.name = trimmed;
  }

  if (input.description !== undefined) {
    data.description = input.description.trim() || null;
  }

  if (Object.keys(data).length === 0) {
    throw ActionError.invalidData("Aucune modification à enregistrer");
  }

  const updated = await prisma.allergen.update({
    where: { id },
    data,
    include: INCLUDE_COUNT,
  });

  return toRow(updated);
}

export async function deleteAllergen(id: string): Promise<void> {
  const allergen = await prisma.allergen.findUnique({
    where: { id },
    include: { _count: { select: { ingredients: true } } },
  });
  if (!allergen) throw ActionError.notFound("Allergène introuvable");

  if (allergen._count.ingredients > 0) {
    throw ActionError.conflict(
      `Cet allergène est utilisé par ${allergen._count.ingredients} ingrédient(s). Retirez-le avant de le supprimer.`,
    );
  }

  await prisma.allergen.delete({ where: { id } });
}

export async function reorderAllergens(
  items: { id: string; displayOrder: number }[],
): Promise<void> {
  const ids = items.map((i) => i.id);
  const found = await prisma.allergen.findMany({
    where: { id: { in: ids } },
    select: { id: true },
  });
  if (found.length !== ids.length) {
    throw ActionError.invalidData(
      "Certains allergènes du réordonnancement n'existent pas",
    );
  }

  await prisma.$transaction(
    items.map((item) =>
      prisma.allergen.update({
        where: { id: item.id },
        data: { displayOrder: item.displayOrder },
      }),
    ),
  );
}

export async function upsertAllergensFromJson(
  rows: AllergenJsonRow[],
): Promise<AllergenImportResult> {
  // Garde-fous doublons côté service (défense en profondeur, Zod a déjà validé)
  const providedIds = rows
    .map((r) => r.id)
    .filter((id): id is string => Boolean(id));
  if (new Set(providedIds).size !== providedIds.length) {
    throw ActionError.importInvalid("Identifiants dupliqués dans le JSON");
  }
  const names = rows.map((r) => r.name);
  if (new Set(names).size !== names.length) {
    throw ActionError.importInvalid("Noms dupliqués dans le JSON");
  }

  let created = 0;
  let updated = 0;
  let unchanged = 0;

  await prisma.$transaction(async (tx) => {
    const maxRow = await tx.allergen.aggregate({
      _max: { displayOrder: true },
    });
    let nextOrder = (maxRow._max.displayOrder ?? -1) + 1;

    for (const row of rows) {
      if (row.id) {
        const existing = await tx.allergen.findUnique({
          where: { id: row.id },
        });

        if (existing) {
          const nameChanged = row.name !== existing.name;
          const descChanged =
            row.description !== undefined &&
            row.description !== existing.description;
          const orderChanged =
            row.displayOrder !== undefined &&
            row.displayOrder !== existing.displayOrder;

          if (!nameChanged && !descChanged && !orderChanged) {
            unchanged++;
            continue;
          }

          if (nameChanged) {
            const conflict = await tx.allergen.findUnique({
              where: { name: row.name },
            });
            if (conflict && conflict.id !== row.id) {
              throw ActionError.importInvalid(
                `Le nom « ${row.name} » est déjà utilisé par un autre allergène`,
              );
            }
          }

          await tx.allergen.update({
            where: { id: row.id },
            data: {
              ...(nameChanged ? { name: row.name } : {}),
              ...(descChanged ? { description: row.description ?? null } : {}),
              ...(orderChanged ? { displayOrder: row.displayOrder } : {}),
            },
          });
          updated++;
        } else {
          const nameConflict = await tx.allergen.findUnique({
            where: { name: row.name },
          });
          if (nameConflict) {
            throw ActionError.importInvalid(
              `Le nom « ${row.name} » est déjà utilisé par un autre allergène`,
            );
          }
          await tx.allergen.create({
            data: {
              id: row.id,
              name: row.name,
              description: row.description ?? null,
              displayOrder: row.displayOrder ?? nextOrder++,
            },
          });
          created++;
        }
      } else {
        // Pas d'id : si le nom existe déjà, on demande explicitement l'id
        // pour éviter toute mise à jour silencieuse ambiguë.
        const nameConflict = await tx.allergen.findUnique({
          where: { name: row.name },
        });
        if (nameConflict) {
          throw ActionError.importInvalid(
            `Le nom « ${row.name} » existe déjà. Fournissez l'id pour le mettre à jour.`,
          );
        }
        await tx.allergen.create({
          data: {
            name: row.name,
            description: row.description ?? null,
            displayOrder: row.displayOrder ?? nextOrder++,
          },
        });
        created++;
      }
    }
  });

  return { created, updated, unchanged };
}