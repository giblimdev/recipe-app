/*
path :           app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/recipe.ts
tag :            ["action", "recipe", "crud", "server-action", "better-auth"]
projectId:       <UltimateBaseApp>
type :           action
generic :        false

role :           Server Actions pour le domaine Recipe. Chaque action résout
                 le contexte (session Better Auth + workspace + team via les
                 slugs) avec resolveRecipeContext, valide l'entrée Zod,
                 délègue à services/recipe.service.ts, revalide les paths
                 Next.js et retourne un ActionResult discriminant que le
                 formulaire consomme (succès / erreur / fieldErrors).
                 resolveRecipeContext est EXPORTÉ pour être réutilisé par les
                 pages Server Component (redirect si non connecté, notFound
                 si workspace ou team introuvable).

                 Chaque catch commence par `unstable_rethrow(error)` : les
                 sentinelles Next.js (NEXT_REDIRECT / NEXT_NOT_FOUND) lancées
                 par redirect() et notFound() NE DOIVENT PAS être avalées
                 par un try/catch, sinon un utilisateur non connecté verrait
                 un message d'erreur au lieu d'être redirigé vers /login.

                 ⚠️ Pas de vérification d'appartenance (membership) dans
                 resolveRecipeContext pour l'instant : tout utilisateur
                 connecté peut accéder à un couple (wslug, tslug) existant.
                 À réintroduire quand le modèle Member/Membership sera
                 stabilisé côté Better Auth.

                 Les enums Prisma (Difficulty, RecipeStatus) sont importés en
                 `import type` uniquement. Les itérations runtime utilisent
                 DIFFICULTIES / RECIPE_STATUSES de @/lib/constants pour ne
                 jamais tirer Prisma runtime dans un chunk client (Turbopack
                 résout parfois les imports des fichiers "use server").

flow:            formulaire → action(wslug, tslug, input) → resolveRecipeContext
                 → schema.safeParse → recipe.service → revalidatePath →
                 ActionResult.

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
                  "@/lib/auth/auth.ts",
                  "@/lib/validations/recipe.ts",
                  "@/lib/constants.ts",
                  "@/types/recipe/index.ts"]
imports:         ["next/cache",
                  "next/headers",
                  "next/navigation",
                  "@/lib/db",
                  "@/lib/auth/auth",
                  "@/lib/validations/recipe",
                  "@/lib/generated/prisma/client",
                  "@/lib/constants",
                  "@/types/recipe",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/services/recipe.service"]
exports:         ["resolveRecipeContext",
                  "RecipeContext",
                  "createRecipeAction",
                  "updateRecipeAction",
                  "softDeleteRecipeAction",
                  "restoreRecipeAction",
                  "publishRecipeAction",
                  "archiveRecipeAction",
                  "duplicateRecipeAction",
                  "getRecipeBySlugAction",
                  "listRecipesAction"]
useBy:           ["@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/page.tsx",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/new/page.tsx",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/[rslug]/page.tsx",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/[rslug]/edit/page.tsx",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/ingredients/page.tsx",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/ingredients/new/page.tsx",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/ingredients/[islug]/page.tsx",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe-form.tsx"]

userStories:     ["*en tant qu'utilisateur je veux créer, modifier, dupliquer et publier une recette sans perdre mes données en cas d'erreur"]
status:          planned
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { notFound, redirect, unstable_rethrow } from "next/navigation";
import { prisma } from "@/lib/db";
import { auth } from "@/lib/auth/auth";
import {
  recipeCreateSchema,
  recipeUpdateSchema,
} from "@/lib/validations/recipe";
import type {
  Difficulty,
  RecipeStatus,
} from "@/lib/generated/prisma/client";
import { DIFFICULTIES, RECIPE_STATUSES } from "@/lib/constants";
import type { RecipeListFilters } from "@/types/recipe";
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

export type { RecipeContext };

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

/**
 * Résout le contexte d'exécution d'une action ou d'une page recette.
 * Exporté pour que les pages Server Component puissent l'appeler en amont
 * du fetch de données.
 *
 * Vérifications actuelles :
 *   1. session Better Auth valide (sinon redirect /login)
 *   2. workspace existant pour ce slug (sinon notFound)
 *   3. team existante dans ce workspace (sinon notFound)
 *
 * ⚠️ Pas de vérification d'appartenance (membership) : tout utilisateur
 * connecté peut accéder à un couple (wslug, tslug) existant. À réintroduire
 * quand le modèle Member/Membership sera stabilisé.
 *
 * Utilise redirect/notFound (sentinelles Next.js) plutôt que throw :
 * - redirect("/login") interrompt le rendu et redirige
 * - notFound() interrompt le rendu et affiche not-found.tsx
 * Les Server Actions qui l'appellent dans un try/catch DOIVENT appeler
 * unstable_rethrow(error) en première ligne du catch pour laisser
 * remonter ces sentinelles (sinon elles sont avalées et l'utilisateur
 * voit un message d'erreur au lieu d'être redirigé).
 */
export async function resolveRecipeContext(
  wslug: string,
  tslug: string,
): Promise<RecipeContext> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) redirect("/login");

  const workspace = await prisma.workspace.findUnique({
    where: { slug: wslug },
    select: { id: true },
  });
  if (!workspace) notFound();

  const team = await prisma.team.findFirst({
    where: { slug: tslug, workspaceId: workspace.id },
    select: { id: true },
  });
  if (!team) notFound();

  return {
    userId: session.user.id,
    workspaceId: workspace.id,
    teamId: team.id,
  };
}

/**
 * Convertit les issues Zod v4 en Record<path, messages[]>.
 * Zod v4 type `issue.path` en PropertyKey[] (string | number | symbol) ;
 * on convertit chaque segment en string avant le join.
 */
function zodToFieldErrors(
  issues: ReadonlyArray<{ path: ReadonlyArray<PropertyKey>; message: string }>,
): Record<string, string[]> {
  const result: Record<string, string[]> = {};
  for (const issue of issues) {
    const key =
      issue.path.map((segment) => String(segment)).join(".") || "_root";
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
    unstable_rethrow(error);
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
    unstable_rethrow(error);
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
    unstable_rethrow(error);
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
    unstable_rethrow(error);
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
    unstable_rethrow(error);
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
    unstable_rethrow(error);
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
    unstable_rethrow(error);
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
  } catch (error) {
    unstable_rethrow(error);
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
  } catch (error) {
    unstable_rethrow(error);
    return {
      items: [],
      total: 0,
      page: 1,
      pageSize: 12,
      totalPages: 0,
    };
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Parsing des filtres de liste
// ─────────────────────────────────────────────────────────────────────────────

const RECIPE_SORT_BY = ["updatedAt", "createdAt", "title"] as const;
type RecipeSortBy = (typeof RECIPE_SORT_BY)[number];

function isRecipeSortBy(value: unknown): value is RecipeSortBy {
  return (
    typeof value === "string" &&
    (RECIPE_SORT_BY as readonly string[]).includes(value)
  );
}

function parseListFilters(raw: unknown): RecipeListFilters {
  const obj = (raw && typeof raw === "object" ? raw : {}) as Record<
    string,
    unknown
  >;

  const page = Number(obj.page) > 0 ? Number(obj.page) : 1;
  const pageSize =
    Number(obj.pageSize) > 0 ? Math.min(Number(obj.pageSize), 100) : 12;

  const sortBy: RecipeSortBy = isRecipeSortBy(obj.sortBy)
    ? obj.sortBy
    : "updatedAt";

  const sortDir: "asc" | "desc" = obj.sortDir === "asc" ? "asc" : "desc";

  const status: RecipeStatus | undefined =
    typeof obj.status === "string" &&
    (RECIPE_STATUSES as readonly string[]).includes(obj.status)
      ? (obj.status as RecipeStatus)
      : undefined;

  const difficulty: Difficulty | undefined =
    typeof obj.difficulty === "string" &&
    (DIFFICULTIES as readonly string[]).includes(obj.difficulty)
      ? (obj.difficulty as Difficulty)
      : undefined;

  return {
    search:
      typeof obj.search === "string" && obj.search.trim()
        ? obj.search.trim()
        : undefined,
    status,
    difficulty,
    category: typeof obj.category === "string" ? obj.category : undefined,
    cuisine: typeof obj.cuisine === "string" ? obj.cuisine : undefined,
    page,
    pageSize,
    sortBy,
    sortDir,
  };
}