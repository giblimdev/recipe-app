/*
path :           lib/allergen/queries.ts
tag :            ["allergen", "queries", "prisma", "read"]
projectId :      <UltimateBaseApp>
type :           helper
generic :        false

role :           Lectures Prisma du module Allergen. getAllAllergens retourne
                 tous les allergènes triés par displayOrder ASC puis name ASC
                 (avec ingredientCount). getAllergenById pour la fiche.
                 Les allergènes étant un référentiel global (pas de scope
                 workspace), aucune vérification de scope n'est nécessaire.

flow :           Server Component page → queries → projection AllergenRow.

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
relatedFiles :   ["@/lib/allergen/types.ts", "@/lib/db.ts"]
imports :        ["@/lib/db", "@/lib/allergen/types"]
exports :        ["getAllAllergens", "getAllergenById"]
useBy :          ["@/app/superadmin/allergens/page.tsx"]

userStories :    ["*en tant qu'admin je veux lister tous les allergènes triés par ordre d'affichage"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

import { prisma } from "@/lib/db";
import type { AllergenRow } from "@/lib/allergen/types";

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

export async function getAllAllergens(): Promise<AllergenRow[]> {
  const rows = await prisma.allergen.findMany({
    orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
    include: { _count: { select: { ingredients: true } } },
  });
  return rows.map(toRow);
}

export async function getAllergenById(id: string): Promise<AllergenRow | null> {
  const raw = await prisma.allergen.findUnique({
    where: { id },
    include: { _count: { select: { ingredients: true } } },
  });
  return raw ? toRow(raw) : null;
}