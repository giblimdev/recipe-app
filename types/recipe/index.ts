/*
path :           types/recipe/index.ts
tag :            ["types", "recipe", "view-model", "prisma", "cost", "allergen"]
projectId:       <UltimateBaseApp>
type:            helper
generic:         true

role:            Source unique des types de vue du domaine Recipe. Découple
                 les composants et services purs du schéma Prisma en exposant
                 (1) un type Prisma enrichi pour la couche repository,
                 (2) des projections minimales et stables pour l'UI
                 (RecipeCardData, RecipeIngredientView, RecipeStepView),
                 (3) les contrats de sortie des services purs
                 (CostBreakdown, AllergenSummary),
                 (4) le format de sauvegarde JSON (SerializableRecipe),
                 (5) les types de filtre et de pagination pour la liste.
                 Permet à cost.service et allergen.service d'être testables
                 sans Prisma : ils reçoivent RecipeWithRelations et retournent
                 CostBreakdown / AllergenSummary, deux types purs.

flow:            recipe.repo.ts → RecipeWithRelations → services purs →
                 CostBreakdown + AllergenSummary → recipe.service compose
                 RecipeCardData[] pour la liste, RecipeDetail (via include
                 Prisma) pour la page détail. Aucune logique ici, uniquement
                 des déclarations de types exportées.

ecosystem:       Recipe = [
                   "@/lib/utils/units.ts",
                   "@/lib/validations/recipe.ts",
                   "@/types/recipe/index.ts",
                 ]
relatedFiles:    ["@/lib/constants.ts",
                  "@/lib/utils/units.ts",
                  "@/lib/validations/recipe.ts",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/services/cost.service.ts",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/services/allergen.service.ts",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/services/recipe.service.ts",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/recipe.ts",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe-card.tsx",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe-detail.tsx"]
imports:         ["@/lib/generated/prisma/client",
                  "@/lib/constants"]
exports:         ["RecipeWithRelations",
                  "RecipeCardData",
                  "RecipeIngredientView",
                  "RecipeStepView",
                  "CostLineItem",
                  "CostBreakdown",
                  "AllergenEntry",
                  "AllergenSummary",
                  "SerializableRecipe",
                  "RecipeListFilters",
                  "RecipeListResult"]
useBy:           ["@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/services/cost.service.ts",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/services/allergen.service.ts",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/services/recipe.service.ts",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/recipe.ts",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe-card.tsx",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe-detail.tsx",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe-form.tsx"]

userStories:     ["*en tant que développeur je veux des types de vue stables pour ne pas coupler l'UI au schéma Prisma"]
status:          planned
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

import type {
  Difficulty,
  Prisma,
  RecipeStatus,
  Unit,
} from "@/lib/generated/prisma/client";
import type { IncoAllergenCode } from "@/lib/constants";

// ─────────────────────────────────────────────────────────────────────────────
// 1. TYPE PRISMA ENRICHI — sortie du repository
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Recette avec ses ingrédients (jointure référentiel) et ses étapes.
 * C'est le type de retour de `recipe.repo.findWithRelations()`.
 *
 * Les Decimal Prisma (`yieldQuantity`, `unitEstimatedCost`) sortent en
 * `Prisma.Decimal | null` ; la conversion en number|string est la
 * responsabilité des services purs (cost, serialize).
 */
export type RecipeWithRelations = Prisma.RecipeGetPayload<{
  include: {
    ingredients: {
      include: {
        ingredient: true;
      };
    };
    steps: true;
  };
}>;

// ─────────────────────────────────────────────────────────────────────────────
// 2. PROJECTIONS DE VUE — consommées par les composants
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Projection minimale pour une carte recette dans la liste.
 * Ne jamais passer un RecipeWithRelations à <RecipeCard /> : transporter
 * 40 champs inutiles couplera l'UI au schéma et alourdira le payload.
 *
 * `costPerServing` : priorité au coût calculé par cost.service,
 * fallback sur `unitEstimatedCost` manuel, sinon null (carte affiche "—").
 */
export type RecipeCardData = {
  id: string;
  slug: string;
  title: string;
  imageUrl: string | null;
  category: string | null;
  cuisine: string | null;
  difficulty: Difficulty;
  status: RecipeStatus;
  servings: number | null;
  prepMinutes: number | null;
  cookMinutes: number | null;
  costPerServing: number | null;
  allergenCodes: IncoAllergenCode[];
  updatedAt: Date;
};

/**
 * Ingrédient affiché dans la page détail.
 * `isLinkedToReference` distingue visuellement la copie libre (badge "libre")
 * de l'ingrédient référencé (icône lien) — point d'UX critique pour que
 * l'utilisateur comprenne pourquoi le prix ne se met pas à jour.
 */
export type RecipeIngredientView = {
  id: string;
  name: string;
  description: string | null;
  quantity: number | null;
  unit: Unit | null;
  displayOrder: number;
  ingredientId: string | null;
  isLinkedToReference: boolean;
};

/**
 * Étape affichée dans la page détail.
 * `displayOrder` reste 0-indexé en base ; l'UI affiche displayOrder + 1.
 */
export type RecipeStepView = {
  id: string;
  instruction: string;
  durationMin: number | null;
  displayOrder: number;
};

// ─────────────────────────────────────────────────────────────────────────────
// 3. SORTIE DU COST SERVICE — transparence = confiance
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Une ligne du détail de calcul.
 * `subtotal` = quantity convertie en base × unitPrice de l'ingrédient lié.
 * `isResolved` = false si l'ingrédient n'est pas lié au référentiel, si
 * l'unité est incohérente (g ↔ ml), ou si unitPrice est nul → la ligne
 * apparaît grisée avec le `reason` affiché en tooltip.
 */
export type CostLineItem = {
  name: string;
  quantity: number | null;
  unit: Unit | null;
  unitPrice: number | null;
  subtotal: number | null;
  isResolved: boolean;
  reason: string | null;
};

/**
 * Résultat complet de cost.service.
 * - totalCost : somme des subtotals résolus
 * - costPerServing : totalCost / servings (null si servings absent ou 0)
 * - missingPrices : noms des lignes non résolues (affichage "prix manquant")
 * - currency : EUR par défaut, surchargeable par l'appelant si multi-devise
 */
export type CostBreakdown = {
  totalCost: number;
  costPerServing: number | null;
  servings: number | null;
  currency: string;
  lineItems: CostLineItem[];
  missingPrices: string[];
  unresolvedLines: number;
};

// ─────────────────────────────────────────────────────────────────────────────
// 4. SORTIE DU ALLERGEN SERVICE — agrégation depuis les ingrédients liés
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Un allergène résolu, qu'il soit INCO ou non.
 * `code` est null pour les allergènes hors INCO (créés par l'admin).
 * `emoji` et `description` sont injectés depuis INCO_ALLERGENS pour éviter
 * une requête DB au moment de l'affichage du badge.
 */
export type AllergenEntry = {
  name: string;
  code: IncoAllergenCode | null;
  emoji: string | null;
  description: string | null;
};

/**
 * Agrégat retourné par allergen.service.aggregate(recipe).
 * - all : liste ordonnée par displayOrder puis par nom
 * - codes : sous-ensemble INCO (utile pour les filtres "sans lactose")
 * - extras : noms hors INCO (badge générique sans emoji)
 */
export type AllergenSummary = {
  all: AllergenEntry[];
  codes: IncoAllergenCode[];
  extras: string[];
};

// ─────────────────────────────────────────────────────────────────────────────
// 5. SAUVEGARDE JSON — snapshot dans Recipe.savedRecipeJson
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Forme stable du JSON stocké dans `Recipe.savedRecipeJson`.
 * Les Decimal Prisma sont convertis en string pour rester JSON-safe
 * (Prisma.Decimal n'est pas sérialisable de façon stable).
 *
 * `version` permet de migrer le format si le schéma évolue sans casser
 * les snapshots existants (le consommateur ignore les versions inconnues).
 */
export type SerializableRecipe = {
  version: 1;
  capturedAt: string;
  recipe: {
    title: string;
    slug: string;
    description: string | null;
    imageUrl: string | null;
    category: string | null;
    cuisine: string | null;
    difficulty: Difficulty;
    status: RecipeStatus;
    language: string | null;
    servings: number | null;
    yieldQuantity: string | null;
    yieldUnit: Unit | null;
    unitEstimatedCost: string | null;
    prepMinutes: number | null;
    cookMinutes: number | null;
    ingredients: Array<{
      name: string;
      description: string | null;
      quantity: string | null;
      unit: Unit | null;
      displayOrder: number;
      ingredientId: string | null;
    }>;
    steps: Array<{
      instruction: string;
      durationMin: number | null;
      displayOrder: number;
    }>;
  };
};

// ─────────────────────────────────────────────────────────────────────────────
// 6. FILTRES & PAGINATION — page liste
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Filtres de la page liste, résolus depuis les searchParams de l'URL.
 * Tous les champs sont optionnels : la page applique des défauts
 * (page=1, pageSize=12, sortBy="updatedAt", sortDir="desc").
 */
export type RecipeListFilters = {
  search?: string;
  status?: RecipeStatus;
  difficulty?: Difficulty;
  category?: string;
  cuisine?: string;
  page: number;
  pageSize: number;
  sortBy: "updatedAt" | "createdAt" | "title";
  sortDir: "asc" | "desc";
};

/**
 * Résultat paginé de la liste. `items` est déjà projeté en RecipeCardData
 * (services appliqués) — le repo retourne le brut, recipe.service projette.
 */
export type RecipeListResult = {
  items: RecipeCardData[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
};