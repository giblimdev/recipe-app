/*
path :           app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/services/slug.service.ts
tag :            ["service", "slug", "recipe", "unicity", "helper"]
projectId:       <UltimateBaseApp>
type:            helper
generic:         true

role:            Génération et garantie d'unicité des slugs de recette par
                 workspace. Expose slugify (transformation pure, accents et
                 caractères spéciaux retirés), isSlugAvailable (vérification
                 unitaire) et generateUniqueSlug (candidate + suffixe -N jusqu'à
                 disponibilité). Accepte le client Prisma en paramètre pour
                 pouvoir être appelé à l'intérieur d'un $transaction (tx) sans
                 créer de requêtes hors transaction. Fallback horodaté si 100
                 suffixes sont épuisés (cas pathologique).

flow:            slugify("Tarte aux pommes") → "tarte-aux-pommes".
                 generateUniqueSlug(prisma, workspaceId, "Tarte") → essaye
                 "tarte", "tarte-2"… jusqu'à libération ; retourne la première
                 candidate disponible.

ecosystem:       Recipe = [
                   "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/recipe.ts",
                   "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/services/allergen.service.ts",
                   "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/services/cost.service.ts",
                   "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/services/recipe.service.ts",
                   "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/services/slug.service.ts",
                   "@/lib/constants.ts",
                   "@/lib/utils/units.ts",
                   "@/lib/validations/recipe.ts",
                   "@/types/recipe/index.ts",
                 ]
relatedFiles:    ["@/lib/db.ts",
                  "@/lib/validations/recipe.ts"]
imports:         ["@/lib/generated/prisma/client"]
exports:         ["slugify",
                  "isSlugAvailable",
                  "generateUniqueSlug"]
useBy:           ["@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/services/recipe.service.ts"]

userStories:     ["*en tant que développeur je veux un slug unique par workspace pour garantir la stabilité des URLs de recettes"]
status:          planned
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

import type { Prisma, PrismaClient } from "@/lib/generated/prisma/client";

type PrismaLike = PrismaClient | Prisma.TransactionClient;

const MAX_SUFFIX = 100;

export function slugify(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120);
}

export async function isSlugAvailable(
  client: PrismaLike,
  workspaceId: string,
  slug: string,
  excludeId?: string,
): Promise<boolean> {
  const existing = await client.recipe.findFirst({
    where: {
      workspaceId,
      slug,
      ...(excludeId ? { NOT: { recipeid: excludeId } } : {}),
    },
    select: { recipeid: true },
  });
  return existing == null;
}

export async function generateUniqueSlug(
  client: PrismaLike,
  workspaceId: string,
  title: string,
  excludeId?: string,
): Promise<string> {
  const base = slugify(title) || "recette";

  if (await isSlugAvailable(client, workspaceId, base, excludeId)) {
    return base;
  }

  for (let suffix = 2; suffix <= MAX_SUFFIX; suffix += 1) {
    const candidate = `${base}-${suffix}`;
    if (await isSlugAvailable(client, workspaceId, candidate, excludeId)) {
      return candidate;
    }
  }

  const fallback = `${base}-${Date.now().toString(36)}`;
  return fallback;
}