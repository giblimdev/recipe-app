/*
path :           app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/ingredient-link.ts
tag :            ["action", "ingredient", "recipe", "link", "upsert", "server"]
projectId:       <UltimateBaseApp>
type:            action
generic:         false

role:            Server Actions dédiées au rattachement d'un
                 RecipeIngredient à un Ingredient du référentiel (ou à son
                 détachement), avec création à la volée de l'ingrédient
                 référencé s'il n'existe pas.
                 - upsertIngredientQuickAction : cherche un Ingredient par
                   nom (insensitive), le crée s'il est absent avec
                   unitPrice=0 / displayOrder=0, retourne id/name/unit/price.
                 - linkRecipeIngredientAction : met à jour
                   RecipeIngredient.ingredientId (null = détachement) et
                   synchronise optionnellement le `name` avec celui du
                   référentiel. Revalide la page recette.
                 Aucune vérification multi-tenant (Ingredient n'a pas de
                 workspaceId) ; requireUser protège l'accès.
flow:            linker → upsertIngredientQuickAction(name) → id
                 → linkRecipeIngredientAction({ recipeIngredientId,
                 ingredientId, syncName }) → revalidatePath.
ecosystem:       Recipe = [
                   "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/recipe.ts",
                   "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/ingredient-link.ts",
                 ]
relatedFiles:    ["@/lib/db", "@/lib/auth/auth"]
imports:         ["server-only", "next/cache", "next/headers",
                  "@/lib/db", "@/lib/auth/auth"]
exports:         ["upsertIngredientQuickAction", "linkRecipeIngredientAction",
                  "UpsertIngredientQuickResult", "LinkRecipeIngredientResult"]
useBy:           ["@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/ingredient-linker.tsx"]

userStories:     ["*en tant qu'utilisateur je veux rattacher un ingrédient libre à un ingrédient du référentiel",
                  "*en tant qu'utilisateur je veux détacher un ingrédient référencé pour le rendre libre",
                  "*en tant qu'utilisateur je veux créer un ingrédient référentiel à la volée s'il n'existe pas"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

"use server";

import "server-only";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { prisma } from "@/lib/db";
import { auth } from "@/lib/auth/auth";

async function requireUser() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) throw new Error("Vous devez être connecté");
  return session.user;
}

export type UpsertIngredientQuickResult =
  | {
      ok: true;
      id: string;
      name: string;
      defaultUnit: string | null;
      unitPrice: number;
    }
  | { ok: false; error: string };

export async function upsertIngredientQuickAction(input: {
  name: string;
}): Promise<UpsertIngredientQuickResult> {
  try {
    await requireUser();
    const name = (input.name ?? "").trim();
    if (!name) return { ok: false, error: "Le nom de l'ingrédient est requis." };
    if (name.length > 120)
      return { ok: false, error: "Le nom ne peut pas dépasser 120 caractères." };

    const existing = await prisma.ingredient.findFirst({
      where: { name: { equals: name, mode: "insensitive" } },
      select: { id: true, name: true, defaultUnit: true, unitPrice: true },
    });
    if (existing) {
      return {
        ok: true,
        id: existing.id,
        name: existing.name,
        defaultUnit: existing.defaultUnit ?? null,
        unitPrice: Number(existing.unitPrice),
      };
    }

    const created = await prisma.ingredient.create({
      data: { name, unitPrice: 0, displayOrder: 0 },
      select: { id: true, name: true, defaultUnit: true, unitPrice: true },
    });
    return {
      ok: true,
      id: created.id,
      name: created.name,
      defaultUnit: created.defaultUnit ?? null,
      unitPrice: Number(created.unitPrice),
    };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Erreur inconnue.",
    };
  }
}

export type LinkRecipeIngredientResult =
  | { ok: true; name: string; ingredientId: string | null }
  | { ok: false; error: string };

export async function linkRecipeIngredientAction(input: {
  recipeIngredientId: string;
  ingredientId: string | null;
  /** Si true (défaut) et qu'on rattache, le `name` est écrasé par
   *  celui du référentiel. Si false, on garde le nom actuel. */
  syncName?: boolean;
}): Promise<LinkRecipeIngredientResult> {
  try {
    await requireUser();

    if (!input.recipeIngredientId) {
      return { ok: false, error: "Identifiant d'ingrédient de recette requis." };
    }

    // Charge la ligne cible (existe ?)
    const current = await prisma.recipeIngredient.findUnique({
      where: { id: input.recipeIngredientId },
      select: { id: true, name: true, ingredientId: true },
    });
    if (!current) {
      return { ok: false, error: "Ingrédient de recette introuvable." };
    }

    // Charge le référentiel si fourni
    let refName: string | null = null;
    if (input.ingredientId) {
      const ref = await prisma.ingredient.findUnique({
        where: { id: input.ingredientId },
        select: { name: true },
      });
      if (!ref) {
        return { ok: false, error: "Ingrédient du référentiel introuvable." };
      }
      refName = ref.name;
    }

    const shouldSyncName = refName != null && input.syncName !== false;
    const nextName = shouldSyncName ? refName! : current.name;

    await prisma.recipeIngredient.update({
      where: { id: input.recipeIngredientId },
      data: {
        ingredientId: input.ingredientId,
        ...(shouldSyncName ? { name: nextName } : {}),
      },
    });

    // Revalide la page détail / édition de la recette parente
    const parent = await prisma.recipeIngredient.findUnique({
      where: { id: input.recipeIngredientId },
      select: {
        recipe: {
          select: {
            slug: true,
            workspace: { select: { slug: true } },
            team: { select: { slug: true } },
          },
        },
      },
    });
    const ws = parent?.recipe.workspace?.slug;
    const team = parent?.recipe.team?.slug;
    const slug = parent?.recipe.slug;
    if (ws && team && slug) {
      const base = `/business/workspace/${ws}/teams/${team}/recipe`;
      revalidatePath(`${base}/${slug}`);
      revalidatePath(`${base}/${slug}/edit`);
    }

    return {
      ok: true,
      name: nextName,
      ingredientId: input.ingredientId,
    };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Erreur inconnue.",
    };
  }
}