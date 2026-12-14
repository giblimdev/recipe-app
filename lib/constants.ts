/*
path :           lib/constants.ts
tag :            ["constants", "reference-data", "units", "allergens", "ingredient-categories", "difficulty", "recipe-status", "client-safe"]
projectId:       <UltimateBaseApp>
type:            config
generic:         true

role:            Source de vérité unique des libellés FR, symboles d'unités,
                 facteurs de conversion, meta de difficulté et de statut, 14
                 allergènes INCO (UE 1169/2011), 15 catégories d'ingrédients,
                 suggestions libres. CLIENT-SAFE : n'utilise QUE des imports
                 de TYPE depuis Prisma (`import type`) et des string literals
                 pour les clés. Expose les tableaux runtime UNITS,
                 DIFFICULTIES, RECIPE_STATUSES pour itérer sans importer
                 l'enum Prisma côté client (sinon Prisma tirerait
                 `node:module` dans le bundle et casserait Turbopack).

flow:            imports type-only → objets Record<Unit|Difficulty|RecipeStatus,
                 Meta> indexés par string literals → export. Consommé par les
                 badges UI, filtres, formulaires, validations Zod, services
                 purs (cost, allergen), seed Prisma.

ecosystem:       Config = [
                   "@/lib/constants.ts",
                   "@/lib/env.ts",
                 ]
relatedFiles:    ["@/lib/utils/units.ts",
                  "@/lib/validations/recipe.ts",
                  "@/lib/validations/ingredient.ts",
                  "@/prisma/seed.ts"]
imports:         ["@/lib/generated/prisma/client"]
exports:         ["UNITS",
                  "DIFFICULTIES",
                  "RECIPE_STATUSES",
                  "UNIT_META",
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
                  "@/lib/validations/recipe.ts",
                  "@/lib/validations/ingredient.ts",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe-filters.tsx",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe/quantity-input.tsx",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe-form.tsx",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/ingredient-form.tsx"]

userStories:     ["*en tant que développeur je veux importer les référentiels côté client sans tirer Prisma runtime"]
status:          planned
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

import type {
  Difficulty,
  RecipeStatus,
  Unit,
} from "@/lib/generated/prisma/client";

// ─────────────────────────────────────────────────────────────────────────────
// TABLEAUX RUNTIME — itération côté client sans importer l'enum Prisma
// ─────────────────────────────────────────────────────────────────────────────

export const UNITS = [
  "G",
  "KG",
  "ML",
  "CL",
  "L",
  "PIECE",
  "CUILLERE_A_CAFE",
  "CUILLERE_A_SOUPE",
  "PINCEE",
] as const satisfies readonly Unit[];

export const DIFFICULTIES = [
  "EASY",
  "MEDIUM",
  "HARD",
] as const satisfies readonly Difficulty[];

export const RECIPE_STATUSES = [
  "DRAFT",
  "PUBLISHED",
  "ARCHIVED",
] as const satisfies readonly RecipeStatus[];

// ─────────────────────────────────────────────────────────────────────────────
// UNITÉS — label, symbole, dimension, base et facteur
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
 */
export const UNIT_META: Record<Unit, UnitMeta> = {
  G: { label: "gramme", symbol: "g", dimension: "mass", base: "g", factor: 1 },
  KG: {
    label: "kilogramme",
    symbol: "kg",
    dimension: "mass",
    base: "g",
    factor: 1000,
  },
  ML: {
    label: "millilitre",
    symbol: "ml",
    dimension: "volume",
    base: "ml",
    factor: 1,
  },
  CL: {
    label: "centilitre",
    symbol: "cl",
    dimension: "volume",
    base: "ml",
    factor: 10,
  },
  L: {
    label: "litre",
    symbol: "L",
    dimension: "volume",
    base: "ml",
    factor: 1000,
  },
  PIECE: {
    label: "pièce",
    symbol: "pc",
    dimension: "piece",
    base: "piece",
    factor: 1,
  },
  CUILLERE_A_CAFE: {
    label: "cuillère à café",
    symbol: "c. à c.",
    dimension: "volume",
    base: "ml",
    factor: 5,
  },
  CUILLERE_A_SOUPE: {
    label: "cuillère à soupe",
    symbol: "c. à s.",
    dimension: "volume",
    base: "ml",
    factor: 15,
  },
  PINCEE: {
    label: "pincée",
    symbol: "pincée",
    dimension: "mass",
    base: "g",
    factor: 0.35,
  },
};

export const UNITS_BY_DIMENSION: Record<UnitDimension, readonly Unit[]> = {
  mass: ["G", "KG", "PINCEE"],
  volume: ["ML", "CL", "L", "CUILLERE_A_CAFE", "CUILLERE_A_SOUPE"],
  piece: ["PIECE"],
};

// ─────────────────────────────────────────────────────────────────────────────
// DIFFICULTÉ & STATUT
// ─────────────────────────────────────────────────────────────────────────────

type ScalarMeta = { label: string; color: string; order: number };

export const DIFFICULTY_META: Record<Difficulty, ScalarMeta> = {
  EASY: { label: "Facile", color: "green", order: 1 },
  MEDIUM: { label: "Moyen", color: "amber", order: 2 },
  HARD: { label: "Difficile", color: "red", order: 3 },
};

export const RECIPE_STATUS_META: Record<RecipeStatus, ScalarMeta> = {
  DRAFT: { label: "Brouillon", color: "gray", order: 1 },
  PUBLISHED: { label: "Publiée", color: "green", order: 2 },
  ARCHIVED: { label: "Archivée", color: "slate", order: 3 },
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
  {
    code: "CEREALS_GLUTEN",
    name: "Céréales contenant du gluten",
    description: "Blé, seigle, orge, avoine, épeautre…",
    displayOrder: 1,
    emoji: "🌾",
  },
  {
    code: "CRUSTACEANS",
    name: "Crustacés",
    description: "Crevettes, crabes, homards…",
    displayOrder: 2,
    emoji: "🦐",
  },
  {
    code: "EGGS",
    name: "Œufs",
    description: "Œufs et produits à base d'œufs",
    displayOrder: 3,
    emoji: "🥚",
  },
  {
    code: "FISH",
    name: "Poissons",
    description: "Poissons et produits à base de poisson",
    displayOrder: 4,
    emoji: "🐟",
  },
  {
    code: "PEANUTS",
    name: "Arachides",
    description: "Cacahuètes et produits dérivés",
    displayOrder: 5,
    emoji: "🥜",
  },
  {
    code: "SOYBEANS",
    name: "Soja",
    description: "Soja et produits à base de soja",
    displayOrder: 6,
    emoji: "🫘",
  },
  {
    code: "MILK",
    name: "Lait",
    description: "Lait et produits laitiers (lactose)",
    displayOrder: 7,
    emoji: "🥛",
  },
  {
    code: "NUTS",
    name: "Fruits à coque",
    description: "Amandes, noisettes, noix, cajou, pécan…",
    displayOrder: 8,
    emoji: "🌰",
  },
  {
    code: "CELERY",
    name: "Céleri",
    description: "Céleri et produits à base de céleri",
    displayOrder: 9,
    emoji: "🥬",
  },
  {
    code: "MUSTARD",
    name: "Moutarde",
    description: "Moutarde et produits à base de moutarde",
    displayOrder: 10,
    emoji: "🌭",
  },
  {
    code: "SESAME",
    name: "Sésame",
    description: "Graines de sésame",
    displayOrder: 11,
    emoji: "🫓",
  },
  {
    code: "SULPHITES",
    name: "Sulfites",
    description: "Anhydride sulfureux et sulfites (> 10 mg/kg ou 10 mg/L)",
    displayOrder: 12,
    emoji: "🍷",
  },
  {
    code: "LUPIN",
    name: "Lupin",
    description: "Lupin et produits à base de lupin",
    displayOrder: 13,
    emoji: "🌼",
  },
  {
    code: "MOLLUSCS",
    name: "Mollusques",
    description: "Moules, huîtres, calamars, escargots…",
    displayOrder: 14,
    emoji: "🦑",
  },
] as const satisfies readonly IncoAllergen[];

export type IncoAllergenCode = (typeof INCO_ALLERGENS)[number]["code"];

// ─────────────────────────────────────────────────────────────────────────────
// CATÉGORIES D'INGRÉDIENTS
// ─────────────────────────────────────────────────────────────────────────────

type IngredientCategoryRef = {
  name: string;
  description: string;
  displayOrder: number;
  emoji: string;
};

export const INGREDIENT_CATEGORIES = [
  {
    name: "Viandes",
    description: "Bœuf, porc, volaille, agneau…",
    displayOrder: 1,
    emoji: "🥩",
  },
  {
    name: "Poissons",
    description: "Saumon, thon, cabillaud…",
    displayOrder: 2,
    emoji: "🐟",
  },
  {
    name: "Fruits de mer",
    description: "Crevettes, moules, huîtres, calamars…",
    displayOrder: 3,
    emoji: "🦐",
  },
  {
    name: "Légumes",
    description: "Carotte, salade, tomate…",
    displayOrder: 4,
    emoji: "🥕",
  },
  {
    name: "Fruits",
    description: "Pomme, citron, banane…",
    displayOrder: 5,
    emoji: "🍎",
  },
  {
    name: "Produits laitiers",
    description: "Lait, fromages, yaourts…",
    displayOrder: 6,
    emoji: "🧀",
  },
  {
    name: "Œufs",
    description: "Œufs et ovoproduits",
    displayOrder: 7,
    emoji: "🥚",
  },
  {
    name: "Céréales & féculents",
    description: "Blé, riz, pâtes, pomme de terre…",
    displayOrder: 8,
    emoji: "🌾",
  },
  {
    name: "Légumineuses",
    description: "Lentilles, pois chiches, haricots…",
    displayOrder: 9,
    emoji: "🫘",
  },
  {
    name: "Matières grasses",
    description: "Huiles, beurre, margarine, saindoux…",
    displayOrder: 10,
    emoji: "🫒",
  },
  {
    name: "Boissons",
    description: "Eau, jus, café, thé, sodas…",
    displayOrder: 11,
    emoji: "☕",
  },
  {
    name: "Plats composés",
    description: "Plats préparés, mixtures…",
    displayOrder: 12,
    emoji: "🍲",
  },
  {
    name: "Épices & sauces",
    description: "Poivre, curry, ketchup, moutarde…",
    displayOrder: 13,
    emoji: "🧂",
  },
  {
    name: "Additifs",
    description: "Colorants, conservateurs…",
    displayOrder: 14,
    emoji: "🧪",
  },
  {
    name: "Divers",
    description: "Autres ingrédients",
    displayOrder: 15,
    emoji: "📦",
  },
] as const satisfies readonly IngredientCategoryRef[];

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
