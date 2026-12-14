/*
path :           app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/new/page.tsx
tag :            ["page", "recipe", "create", "server", "blocking-route", "json-import"]
projectId:       <UltimateBaseApp>
type:            page
generic:         false

role:            Page de création de recette. Page authentifiée et
                 team-scoped : elle dépend de la session Better Auth via
                 resolveRecipeContext, qui n'est pas une donnée prérendable.
                 `export const instant = false` déclare explicitement la
                 route comme "blocking" — c'est l'usage prévu par Next.js 16
                 pour les pages dont le rendu initial dépend de la session.
                 Fetch une seule fois les référentiels (allergènes +
                 ingrédients) et les SÉRIALISE (unitPrice: number, PAS
                 Decimal) avant de les passer en props à RecipeJsonImport,
                 qui est un Client Component.
                 Le formulaire manuel (RecipeForm) reste disponible au-dessus,
                 et le panneau d'import JSON (RecipeJsonImport) en dessous.

flow:            params → resolveRecipeContext (auth) → prisma.allergen.findMany
                 + prisma.ingredient.findMany → sérialisation (Decimal → number)
                 → <RecipeForm mode="create" /> puis <RecipeJsonImport ... />.

ecosystem:       Recipe = [voir entête partagée]
relatedFiles:    ["@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe-form.tsx",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe-json-import.tsx",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/recipe.ts",
                  "@/lib/db.ts"]
imports:         ["next/link",
                  "lucide-react",
                  "@/components/ui/button",
                  "@/lib/utils",
                  "@/lib/db",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/recipe",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe-form",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe-json-import"]
exports:         ["default", "instant"]
useBy:           []

userStories:     ["*en tant qu'utilisateur je veux créer une recette complète",
                  "*en tant qu'utilisateur je veux créer une recette complète depuis un JSON généré par IA"]
status:          planned
pathChecked:     ✔true
metaDataChecked: ✔true
scriptChecked:   ✘false
*/

// Cette page dépend de la session Better Auth (non prérendable).
// On déclare explicitement la route comme blocking.
export const instant = false;

import Link from "next/link";
import { ArrowLeft, ChefHat, FileJson, Plus, Sparkles } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { prisma } from "@/lib/db";
import { resolveRecipeContext } from "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/recipe";
import { RecipeForm } from "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe-form";
import {
  RecipeJsonImport,
  type AllergenRef,
  type IngredientRef,
} from "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe-json-import";

type PageProps = { params: Promise<{ wslug: string; tslug: string }> };

export default async function NewRecipePage({ params }: PageProps) {
  const { wslug, tslug } = await params;
  await resolveRecipeContext(wslug, tslug);

  // ── Fetch + sérialisation des référentiels ──
  // IMPORTANT : prisma renvoie unitPrice en Decimal. On le convertit en
  // number ICI pour éviter l'erreur "Decimal objects are not supported"
  // au passage vers le Client Component <RecipeJsonImport />.
  const [allergenRows, ingredientRows] = await Promise.all([
    prisma.allergen.findMany({
      orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
      select: { id: true, name: true, description: true },
    }),
    prisma.ingredient.findMany({
      orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
      select: {
        id: true,
        name: true,
        defaultUnit: true,
        unitPrice: true,
        allergens: { select: { name: true } },
      },
    }),
  ]);

  const allergenRefs: AllergenRef[] = allergenRows.map((a) => ({
    id: a.id,
    name: a.name,
    description: a.description ?? null,
  }));

  const ingredientRefs: IngredientRef[] = ingredientRows.map((i) => ({
    id: i.id,
    name: i.name,
    defaultUnit: i.defaultUnit,
    unitPrice: Number(i.unitPrice), // ← Decimal → number
    allergens: i.allergens.map((al) => al.name),
  }));

  const basePath = `/business/workspace/${wslug}/teams/${tslug}/recipe`;
  const workspaceBase = `/business/workspace/${wslug}`;
  const teamBase = `${workspaceBase}/teams/${tslug}`;

  return (
    <div className="m-8 p-5 flex flex-col gap-8">
      {/* Breadcrumb */}
      <nav
        aria-label="Fil d'Ariane"
        className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground"
      >
        <Link
          href="/business/workspace"
          className="transition-colors hover:text-foreground"
        >
          Workspaces
        </Link>
        <span aria-hidden="true">/</span>
        <Link
          href={workspaceBase}
          className="transition-colors hover:text-foreground"
        >
          {wslug}
        </Link>
        <span aria-hidden="true">/</span>
        <Link
          href={teamBase}
          className="transition-colors hover:text-foreground"
        >
          {tslug}
        </Link>
        <span aria-hidden="true">/</span>
        <Link
          href={basePath}
          className="transition-colors hover:text-foreground"
        >
          Recettes
        </Link>
        <span aria-hidden="true">/</span>
        <span className="font-medium text-foreground">Nouvelle</span>
      </nav>

      {/* Hero */}
      <section className="relative overflow-hidden rounded-2xl border bg-gradient-to-br from-violet-500/5 via-background to-emerald-500/10 p-6 shadow-sm sm:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-violet-500/10 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-20 -left-12 h-56 w-56 rounded-full bg-emerald-500/10 blur-3xl"
        />

        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex min-w-0 items-start gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-violet-500 text-white shadow-md">
              <ChefHat className="h-7 w-7" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                  Nouvelle recette
                </h1>
                <span className="inline-flex items-center gap-1 rounded-full bg-violet-500/10 px-2.5 py-0.5 text-xs font-medium text-violet-700 dark:bg-violet-500/15 dark:text-violet-300">
                  <Plus className="h-3 w-3" />
                  Création
                </span>
              </div>
              <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
                Renseignez les informations, les ingrédients et les étapes pour
                créer votre recette — ou collez un JSON généré par IA.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 lg:shrink-0">
            <Link
              href={basePath}
              className={cn(
                buttonVariants({ variant: "ghost", size: "sm" }),
                "gap-1.5",
              )}
            >
              <ArrowLeft className="h-4 w-4" />
              Retour aux recettes
            </Link>
          </div>
        </div>
      </section>

      {/* Formulaire manuel */}
      <section aria-label="Formulaire de création" className="pt-2">
        <div className="mb-4 flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
          <Sparkles className="h-3.5 w-3.5" />
          <span>Détails de la recette</span>
        </div>
        <RecipeForm mode="create" wslug={wslug} tslug={tslug} />
      </section>

      {/* Import JSON (IA) */}
      <section aria-label="Import JSON" className="pt-2">
        <div className="mb-4 flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
          <FileJson className="h-3.5 w-3.5" />
          <span>Ou créer depuis un JSON</span>
        </div>
        <RecipeJsonImport
          wslug={wslug}
          tslug={tslug}
          allergens={allergenRefs}
          ingredients={ingredientRefs}
        />
      </section>
    </div>
  );
}