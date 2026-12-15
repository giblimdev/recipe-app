/*
path :           lib/allergen/queries.ts
tag :            ["allergen", "queries", "prisma", "helper"]
projectId :      <UltimateBaseApp>
type :           helper
generic :        false

role :           Lectures Prisma isolées pour Allergen.
                 - getAllAllergens() : liste ordonnée + _count ingrédients.
                 - getAllergenById(id) : ligne unique + count.

                 ⚠️ CRITIQUE — import dynamique de @/lib/db À L'INTÉRIEUR de
                 chaque fonction. Sans ça, lib/db.ts est chargé au moment où
                 queries.ts est importé par la page — donc AVANT que
                 `await connection()` (dans la page) ne s'exécute. Le
                 `new PrismaNeon(...)` du lib/db.ts appelle randomBytes à
                 ce moment-là, et Next 16 refuse le prerender.
                 Avec l'import dynamique, lib/db.ts est chargé au runtime de
                 la fonction (donc après connection()) → Next skip le
                 prerender → plus d'erreur.

flow :           Server Component → getAllAllergens() → await import(@/lib/db)
                 → prisma.allergen.findMany(...).

ecosystem :      Allergen = [...]
relatedFiles :   ["@/lib/allergen/types.ts", "@/lib/db.ts"]
imports :        ["@/lib/allergen/types"]
exports :        ["getAllAllergens", "getAllergenById"]
useBy :          ["@/app/superadmin/allergens/page.tsx", "@/actions/allergen/actions.ts"]

userStories :    ["*en tant que super admin je veux lister les allergènes",
                  "*en tant que super admin je veux lire un allergène par son id"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

import type { AllergenRow } from "@/lib/allergen/types";

export async function getAllAllergens(): Promise<AllergenRow[]> {
  // Import dynamique : Prisma (et son adapter Neon) n'est chargé qu'au
  // moment de l'exécution — donc après `await connection()` dans la page.
  const { prisma } = await import("@/lib/db");

  const rows = await prisma.allergen.findMany({
    orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
    include: { _count: { select: { ingredients: true } } },
  });

  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    description: r.description,
    displayOrder: r.displayOrder,
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
    ingredientCount: r._count.ingredients,
  }));
}

export async function getAllergenById(
  id: string,
): Promise<AllergenRow | null> {
  const { prisma } = await import("@/lib/db");

  const r = await prisma.allergen.findUnique({
    where: { id },
    include: { _count: { select: { ingredients: true } } },
  });

  if (!r) return null;

  return {
    id: r.id,
    name: r.name,
    description: r.description,
    displayOrder: r.displayOrder,
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
    ingredientCount: r._count.ingredients,
  };
}