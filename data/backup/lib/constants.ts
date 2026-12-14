/*
path :           lib/constants.ts
tag :            ["constants", "reference-data", "units", "allergens", "ingredients", "difficulty", "recipe-status", "i18n-fr"]
projectId:       <UltimateBaseApp>
type:            config
generic:         true

role:            Source de vérité unique pour les libellés FR, les symboles
                 d'unités et leurs facteurs de conversion, les meta de
                 difficulté et de statut de recette, les 14 allergènes INCO
                 (UE 1169/2011) et les 15 catégories d'ingrédients. Consommé
                 par les badges UI, les filtres, les formulaires, les schémas
                 Zod, les services purs (cost, allergen) et le seed Prisma.
                 Aucune logique : uniquement des données typées et immuables.

flow:            Import dans n'importe quel module → accès typé à
                 UNIT_META[unit], DIFFICULTY_META[difficulty], etc.
                 INCO_ALLERGENS et INGREDIENT_CATEGORIES sont consommés par
                 prisma/seed.ts (upsert idempotent avec displayOrder stable).

ecosystem:       Config = [
                   "@/lib/constants.ts",
                   "@/lib/env.ts",
                 ]
relatedFiles:    ["@/lib/utils/units.ts",
                  "@/prisma/seed.ts",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/unit-badge.tsx",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/allergen-badge.tsx"]
imports:         ["@/lib/generated/prisma/client"]
exports:         ["UNIT_META",
                  "UNITS_BY_DIMENSION",
                  "UnitDimension",
                  "DIFFICULTY_META",
                  "RECIPE_STATUS_META",
                  "INCO_ALLERGENS",
                  "IncoAllergenCode",
                  "INGREDIENT_CATEGORIES",
                  "RECIPE_CATEGORY_SUGGESTIONS",
                  "RECIPE_CUISINE_SUGGESTIONS"]
useBy:           ["@/lib/utils/units.ts",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/unit-badge.tsx",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/allergen-badge.tsx",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/quantity-input.tsx",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe-card.tsx",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe-filters.tsx",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe-form.tsx",
                  "@/prisma/seed.ts"]

userStories:     ["*en tant que développeur je veux centraliser les labels FR et les référentiels statiques pour éviter la duplication"]
status:          planned
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

import { Difficulty, RecipeStatus, Unit } from "@/lib/generated/prisma/client";

// ─────────────────────────────────────────────────────────────────────────────
// UNITÉS — label, symbole, dimension, base et facteur de conversion
// ─────────────────────────────────────────────────────────────────────────────

export type UnitDimension = "mass" | "volume" | "piece";

type UnitMeta = {
  label: string;
  symbol: string;
  dimension: UnitDimension;
  base: "g" | "ml" | "piece";
  factor: number;
};

/**
 * Une cuillère est un VOLUME (5 ml / 15 ml), pas une masse.
 * La pincée est une MASSE conventionnelle (0,35 g).
 * Le facteur est toujours exprimé par rapport à `base`.
 */
export const UNIT_META: Record<Unit, UnitMeta> = {
  [Unit.G]: {
    label: "gramme",
    symbol: "g",
    dimension: "mass",
    base: "g",
    factor: 1,
  },
  [Unit.KG]: {
    label: "kilogramme",
    symbol: "kg",
    dimension: "mass",
    base: "g",
    factor: 1000,
  },
  [Unit.ML]: {
    label: "millilitre",
    symbol: "ml",
    dimension: "volume",
    base: "ml",
    factor: 1,
  },
  [Unit.CL]: {
    label: "centilitre",
    symbol: "cl",
    dimension: "volume",
    base: "ml",
    factor: 10,
  },
  [Unit.L]: {
    label: "litre",
    symbol: "L",
    dimension: "volume",
    base: "ml",
    factor: 1000,
  },
  [Unit.PIECE]: {
    label: "pièce",
    symbol: "pc",
    dimension: "piece",
    base: "piece",
    factor: 1,
  },
  [Unit.CUILLERE_A_CAFE]: {
    label: "cuillère à café",
    symbol: "c. à c.",
    dimension: "volume",
    base: "ml",
    factor: 5,
  },
  [Unit.CUILLERE_A_SOUPE]: {
    label: "cuillère à soupe",
    symbol: "c. à s.",
    dimension: "volume",
    base: "ml",
    factor: 15,
  },
  [Unit.PINCEE]: {
    label: "pincée",
    symbol: "pincée",
    dimension: "mass",
    base: "g",
    factor: 0.35,
  },
};

/**
 * Unités groupées par dimension — utilisé par quantity-input
 * pour ne proposer que les unités convertibles entre elles.
 */
export const UNITS_BY_DIMENSION: Record<UnitDimension, readonly Unit[]> = {
  mass: [Unit.G, Unit.KG, Unit.PINCEE],
  volume: [Unit.ML, Unit.CL, Unit.L, Unit.CUILLERE_A_CAFE, Unit.CUILLERE_A_SOUPE],
  piece: [Unit.PIECE],
};

// ─────────────────────────────────────────────────────────────────────────────
// DIFFICULTÉ & STATUT
// ─────────────────────────────────────────────────────────────────────────────

type ScalarMeta = { label: string; color: string; order: number };

export const DIFFICULTY_META: Record<Difficulty, ScalarMeta> = {
  [Difficulty.EASY]: { label: "Facile", color: "green", order: 1 },
  [Difficulty.MEDIUM]: { label: "Moyen", color: "amber", order: 2 },
  [Difficulty.HARD]: { label: "Difficile", color: "red", order: 3 },
};

export const RECIPE_STATUS_META: Record<RecipeStatus, ScalarMeta> = {
  [RecipeStatus.DRAFT]: { label: "Brouillon", color: "gray", order: 1 },
  [RecipeStatus.PUBLISHED]: { label: "Publiée", color: "green", order: 2 },
  [RecipeStatus.ARCHIVED]: { label: "Archivée", color: "slate", order: 3 },
};

// ─────────────────────────────────────────────────────────────────────────────
// 14 ALLERGÈNES INCO (UE 1169/2011) — seed + fallback d'affichage
// ─────────────────────────────────────────────────────────────────────────────

type IncoAllergen = {
  code: string;
  name: string;
  description: string;
  displayOrder: number;
  emoji: string;
};

export const INCO_ALLERGENS = [
  { code: "CEREALS_GLUTEN", name: "Céréales contenant du gluten", description: "Blé, seigle, orge, avoine, épeautre…", displayOrder: 1, emoji: "🌾" },
  { code: "CRUSTACEANS", name: "Crustacés", description: "Crevettes, crabes, homards…", displayOrder: 2, emoji: "🦐" },
  { code: "EGGS", name: "Œufs", description: "Œufs et produits à base d'œufs", displayOrder: 3, emoji: "🥚" },
  { code: "FISH", name: "Poissons", description: "Poissons et produits à base de poisson", displayOrder: 4, emoji: "🐟" },
  { code: "PEANUTS", name: "Arachides", description: "Cacahuètes et produits dérivés", displayOrder: 5, emoji: "🥜" },
  { code: "SOYBEANS", name: "Soja", description: "Soja et produits à base de soja", displayOrder: 6, emoji: "🫘" },
  { code: "MILK", name: "Lait", description: "Lait et produits laitiers (lactose)", displayOrder: 7, emoji: "🥛" },
  { code: "NUTS", name: "Fruits à coque", description: "Amandes, noisettes, noix, cajou, pécan…", displayOrder: 8, emoji: "🌰" },
  { code: "CELERY", name: "Céleri", description: "Céleri et produits à base de céleri", displayOrder: 9, emoji: "🥬" },
  { code: "MUSTARD", name: "Moutarde", description: "Moutarde et produits à base de moutarde", displayOrder: 10, emoji: "🌭" },
  { code: "SESAME", name: "Sésame", description: "Graines de sésame", displayOrder: 11, emoji: "🫓" },
  { code: "SULPHITES", name: "Sulfites", description: "Anhydride sulfureux et sulfites (> 10 mg/kg ou 10 mg/L)", displayOrder: 12, emoji: "🍷" },
  { code: "LUPIN", name: "Lupin", description: "Lupin et produits à base de lupin", displayOrder: 13, emoji: "🌼" },
  { code: "MOLLUSCS", name: "Mollusques", description: "Moules, huîtres, calamars, escargots…", displayOrder: 14, emoji: "🦑" },
] as const satisfies readonly IncoAllergen[];

export type IncoAllergenCode = (typeof INCO_ALLERGENS)[number]["code"];

// ─────────────────────────────────────────────────────────────────────────────
// CATÉGORIES D'INGRÉDIENTS — seed + fallback d'affichage
// ─────────────────────────────────────────────────────────────────────────────

type IngredientCategoryRef = {
  name: string;
  description: string;
  displayOrder: number;
  emoji: string;
};

export const INGREDIENT_CATEGORIES = [
  { name: "Viandes", description: "Bœuf, porc, volaille, agneau…", displayOrder: 1, emoji: "🥩" },
  { name: "Poissons", description: "Saumon, thon, cabillaud…", displayOrder: 2, emoji: "🐟" },
  { name: "Fruits de mer", description: "Crevettes, moules, huîtres, calamars…", displayOrder: 3, emoji: "🦐" },
  { name: "Légumes", description: "Carotte, salade, tomate…", displayOrder: 4, emoji: "🥕" },
  { name: "Fruits", description: "Pomme, citron, banane…", displayOrder: 5, emoji: "🍎" },
  { name: "Produits laitiers", description: "Lait, fromages, yaourts…", displayOrder: 6, emoji: "🧀" },
  { name: "Œufs", description: "Œufs et ovoproduits", displayOrder: 7, emoji: "🥚" },
  { name: "Céréales & féculents", description: "Blé, riz, pâtes, pomme de terre…", displayOrder: 8, emoji: "🌾" },
  { name: "Légumineuses", description: "Lentilles, pois chiches, haricots…", displayOrder: 9, emoji: "🫘" },
  { name: "Matières grasses", description: "Huiles, beurre, margarine, saindoux…", displayOrder: 10, emoji: "🫒" },
  { name: "Boissons", description: "Eau, jus, café, thé, sodas…", displayOrder: 11, emoji: "☕" },
  { name: "Plats composés", description: "Plats préparés, mixtures…", displayOrder: 12, emoji: "🍲" },
  { name: "Épices & sauces", description: "Poivre, curry, ketchup, moutarde…", displayOrder: 13, emoji: "🧂" },
  { name: "Additifs", description: "Colorants, conservateurs…", displayOrder: 14, emoji: "🧪" },
  { name: "Divers", description: "Autres ingrédients", displayOrder: 15, emoji: "📦" },
] as const satisfies readonly IngredientCategoryRef[];

// ─────────────────────────────────────────────────────────────────────────────
// SUGGESTIONS LIBRES — alimentent les Combobox sans contraindre la saisie
// ─────────────────────────────────────────────────────────────────────────────

export const RECIPE_CATEGORY_SUGGESTIONS = [
  "Entrée",
  "Plat principal",
  "Dessert",
  "Boisson",
  "Sauce",
  "Accompagnement",
  "Apéritif",
  "Petit-déjeuner",
] as const;

export const RECIPE_CUISINE_SUGGESTIONS = [
  "Française",
  "Italienne",
  "Espagnole",
  "Colombienne",
  "Mexicaine",
  "Asiatique",
  "Indienne",
  "Méditerranéenne",
  "Américaine",
  "Africaine",
] as const;