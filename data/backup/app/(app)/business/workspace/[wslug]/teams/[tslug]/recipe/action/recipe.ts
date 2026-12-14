/*
path :           app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/recipe.ts
tag :            ["action", "recipe", "crud", "server-action", "better-auth", "multi-tenant"]
projectId:       <UltimateBaseApp>
type:            action
generic:         false

role:            Server Actions pour le domaine Recipe. Chaque action résout
                 le contexte (session Better Auth + workspace + team via les
                 slugs) avec resolveRecipeContext, valide l'entrée Zod,
                 délègue à services/recipe.service.ts, revalide les paths
                 Next.js et retourne un ActionResult discriminant que le
                 formulaire consomme (succès / erreur / fieldErrors).
                 Aucune logique métier ici : uniquement auth + validation +
                 orchestration + revalidation.
 
flow:            formulaire → action(wslug, tslug, input) → resolveRecipeContext
                 → schema.safeParse → recipe.service → revalidatePath →
                 ActionResult. Une erreur de validation renvoie fieldErrors
                 sans toucher la base ; une erreur d'auth renvoie un message
                 générique sans fuite d'information.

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
                  "@/lib/auth",
                  "@/lib/validations/recipe.ts",
                  "@/types/recipe/index.ts"]
imports:         ["next/cache",
                  "next/headers",
                  "@/lib/db",
                  "@/lib/auth",
                  "@/lib/validations/recipe",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/services/recipe.service"]
exports:         ["createRecipeAction",
                  "updateRecipeAction",
                  "softDeleteRecipeAction",
                  "restoreRecipeAction",
                  "publishRecipeAction",
                  "archiveRecipeAction",
                  "duplicateRecipeAction",
                  "getRecipeBySlugAction",
                  "listRecipesAction"]
useBy:           ["@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe-form.tsx",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe-detail.tsx",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/page.tsx"]

userStories:     ["*en tant qu'utilisateur je veux créer, modifier, dupliquer et publier une recette sans perdre mes données en cas d'erreur"]
status:          planned
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { prisma } from "@/lib/db";
import { auth } from "@/lib/auth/auth";
import {
  recipeCreateSchema,
  recipeUpdateSchema,
} from "@/lib/validations/recipe";
import {
  archiveRecipe,
  createRecipe,
  duplicateRecipe,
  findRecipeBySlug,
  listRecipes,
  publishRecipe,
  restoreRecipe,
  softDeleteRecipe,
  updateRecipe,
  type RecipeContext,
} from "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/services/recipe.service";

export type ActionResult<T = void> =
  | { success: true; data: T }
  | { success: false; error: string; fieldErrors?: Record<string, string[]> };

type RecipePath = { wslug: string; tslug: string };

function recipeListPath(p: RecipePath): string {
  return `/business/workspace/${p.wslug}/teams/${p.tslug}/recipe`;
}

function recipeDetailPath(p: RecipePath, slug: string): string {
  return `${recipeListPath(p)}/${slug}`;
}

async function resolveRecipeContext(
  wslug: string,
  tslug: string,
): Promise<RecipeContext> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) {
    throw new Error("Vous devez être connecté pour accéder à cette recette");
  }

  const workspace = await prisma.workspace.findUnique({
    where: { slug: wslug },
    select: { id: true },
  });
  if (!workspace) {
    throw new Error("Espace de travail introuvable");
  }

  const team = await prisma.team.findFirst({
    where: { slug: tslug, workspaceId: workspace.id },
    select: { id: true },
  });
  if (!team) {
    throw new Error("Équipe introuvable");
  }

  // Vérifier l'appartenance au workspace — adapter le modèle selon la
  // configuration Better Auth (Member, WorkspaceMember, Membership…).
  const membership = await prisma.member.findFirst({
    where: { userId: session.user.id, workspaceId: workspace.id },
    select: { id: true },
  });
  if (!membership) {
    throw new Error("Vous n'avez pas accès à cet espace de travail");
  }

  return {
    userId: session.user.id,
    workspaceId: workspace.id,
    teamId: team.id,
  };
}

function zodToFieldErrors(
  issues: ReadonlyArray<{ path: (string | number)[]; message: string }>,
): Record<string, string[]> {
  const result: Record<string, string[]> = {};
  for (const issue of issues) {
    const key = issue.path.join(".") || "_root";
    if (!result[key]) result[key] = [];
    result[key].push(issue.message);
  }
  return result;
}

function errorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  return "Une erreur inattendue est survenue";
}

// ─────────────────────────────────────────────────────────────────────────────
// Création
// ─────────────────────────────────────────────────────────────────────────────

export async function createRecipeAction(
  wslug: string,
  tslug: string,
  input: unknown,
): Promise<ActionResult<{ slug: string }>> {
  const parsed = recipeCreateSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: "Certains champs sont invalides",
      fieldErrors: zodToFieldErrors(parsed.error.issues),
    };
  }

  try {
    const context = await resolveRecipeContext(wslug, tslug);
    const recipe = await createRecipe({ context, data: parsed.data });

    revalidatePath(recipeListPath({ wslug, tslug }));
    return { success: true, data: { slug: recipe.slug } };
  } catch (error) {
    return { success: false, error: errorMessage(error) };
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Mise à jour
// ─────────────────────────────────────────────────────────────────────────────

export async function updateRecipeAction(
  wslug: string,
  tslug: string,
  input: unknown,
): Promise<ActionResult<{ slug: string }>> {
  const parsed = recipeUpdateSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: "Certains champs sont invalides",
      fieldErrors: zodToFieldErrors(parsed.error.issues),
    };
  }

  try {
    const context = await resolveRecipeContext(wslug, tslug);
    const { id, ...data } = parsed.data;
    const recipe = await updateRecipe({ context, id, data });

    revalidatePath(recipeListPath({ wslug, tslug }));
    revalidatePath(recipeDetailPath({ wslug, tslug }, recipe.slug));
    return { success: true, data: { slug: recipe.slug } };
  } catch (error) {
    return { success: false, error: errorMessage(error) };
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Suppression logique / restauration
// ─────────────────────────────────────────────────────────────────────────────

export async function softDeleteRecipeAction(
  wslug: string,
  tslug: string,
  id: string,
): Promise<ActionResult> {
  try {
    const context = await resolveRecipeContext(wslug, tslug);
    await softDeleteRecipe({ context, id });
    revalidatePath(recipeListPath({ wslug, tslug }));
    return { success: true, data: undefined };
  } catch (error) {
    return { success: false, error: errorMessage(error) };
  }
}

export async function restoreRecipeAction(
  wslug: string,
  tslug: string,
  id: string,
): Promise<ActionResult> {
  try {
    const context = await resolveRecipeContext(wslug, tslug);
    await restoreRecipe({ context, id });
    revalidatePath(recipeListPath({ wslug, tslug }));
    return { success: true, data: undefined };
  } catch (error) {
    return { success: false, error: errorMessage(error) };
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Publication / archivage
// ─────────────────────────────────────────────────────────────────────────────

export async function publishRecipeAction(
  wslug: string,
  tslug: string,
  id: string,
): Promise<ActionResult> {
  try {
    const context = await resolveRecipeContext(wslug, tslug);
    await publishRecipe({ context, id });
    revalidatePath(recipeListPath({ wslug, tslug }));
    return { success: true, data: undefined };
  } catch (error) {
    return { success: false, error: errorMessage(error) };
  }
}

export async function archiveRecipeAction(
  wslug: string,
  tslug: string,
  id: string,
): Promise<ActionResult> {
  try {
    const context = await resolveRecipeContext(wslug, tslug);
    await archiveRecipe({ context, id });
    revalidatePath(recipeListPath({ wslug, tslug }));
    return { success: true, data: undefined };
  } catch (error) {
    return { success: false, error: errorMessage(error) };
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Duplication
// ─────────────────────────────────────────────────────────────────────────────

export async function duplicateRecipeAction(
  wslug: string,
  tslug: string,
  id: string,
): Promise<ActionResult<{ slug: string }>> {
  try {
    const context = await resolveRecipeContext(wslug, tslug);
    const recipe = await duplicateRecipe({ context, id });
    revalidatePath(recipeListPath({ wslug, tslug }));
    return { success: true, data: { slug: recipe.slug } };
  } catch (error) {
    return { success: false, error: errorMessage(error) };
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Lectures
// ─────────────────────────────────────────────────────────────────────────────

export async function getRecipeBySlugAction(
  wslug: string,
  tslug: string,
  slug: string,
) {
  try {
    const context = await resolveRecipeContext(wslug, tslug);
    return await findRecipeBySlug({ context, slug });
  } catch {
    return null;
  }
}

export async function listRecipesAction(
  wslug: string,
  tslug: string,
  filters: unknown,
) {
  try {
    const context = await resolveRecipeContext(wslug, tslug);
    const parsed = parseListFilters(filters);
    return await listRecipes({ context, filters: parsed });
  } catch {
    return {
      items: [],
      total: 0,
      page: 1,
      pageSize: 12,
      totalPages: 0,
    };
  }
}

function parseListFilters(raw: unknown) {
  const obj = (raw && typeof raw === "object" ? raw : {}) as Record<
    string,
    unknown
  >;
  const page = Number(obj.page) > 0 ? Number(obj.page) : 1;
  const pageSize =
    Number(obj.pageSize) > 0 ? Math.min(Number(obj.pageSize), 100) : 12;
  const sortBy =
    obj.sortBy === "createdAt" ||
    obj.sortBy === "title" ||
    obj.sortBy === "updatedAt"
      ? obj.sortBy
      : "updatedAt";
  const sortDir = obj.sortDir === "asc" ? "asc" : "desc";

  return {
    search:
      typeof obj.search === "string" && obj.search.trim()
        ? obj.search.trim()
        : undefined,
    status: obj.status as never,
    difficulty: obj.difficulty as never,
    category: typeof obj.category === "string" ? obj.category : undefined,
    cuisine: typeof obj.cuisine === "string" ? obj.cuisine : undefined,
    page,
    pageSize,
    sortBy,
    sortDir,
  };
}
