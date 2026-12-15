JSON.FORMAT.md


# Format JSON — Import/Export des recettes

**Version actuelle** : 1 (implicite, aucune clé `version` n'est requise).

L'import/export des recettes (Phase 6) utilise un **tableau d'objets**.
Le schéma de validation est `recipeJsonArraySchema` dans
`lib/recipe/json-schema.ts`.

## Structure d'un tableau

```json
[
  { /* RecipeJsonRow */ },
  { /* RecipeJsonRow */ }
]
Champs d'un RecipeJsonRow
Champ	Type	Requis	Notes
id	string	non	Si fourni et qu'un Recipe existe avec cet id dans le workspace cible, la recette est mise à jour. Sinon, création. Si absent, matching par slug.
title	string (1-255)	oui	
slug	string ([a-z0-9-]+, 1-255)	oui	Unique par workspace. Sert de clé d'upsert si id absent.
description	string | null	non	max 2000
category	string | null	non	Ex: "plat", "dessert"
cuisine	string | null	non	Ex: "française"
difficulty	"EASY" | "MEDIUM" | "HARD"	non	Défaut MEDIUM
status	"DRAFT" | "PUBLISHED" | "ARCHIVED"	non	Défaut DRAFT
RecipeCategories	string[]	non	Tags libres : ["Vegan", "Sans gluten"]
servings	int (≥1) | null	non	Nombre de portions
yieldQuantity	number (≥0) | null	non	
yieldUnit	enum Unit | null	non	Voir § Unités
prepMinutes	int (≥0) | null	non	
cookMinutes	int (≥0) | null	non	
ingredients	array	non (défaut [])	Voir § Ingrédients
steps	array	non (défaut [])	Voir § Étapes
Ingrédients (ligne de composition)
json
{
  "name": "Farine T55",
  "description": "tamisée",
  "ingredientId": "clxxx...",
  "quantity": 250,
  "unit": "G"
}
Champ	Type	Notes
name	string (requis)	Copie du nom — sert de fallback si ingredientId null
description	string | null	optionnel
ingredientId	string | null	Doit appartenir au workspace cible. Sinon → erreur "Ingrédient X introuvable dans ce workspace."
quantity	number | null	
unit	enum Unit | null	
Étapes
json
{
  "instruction": "Mélanger la farine et l'eau.",
  "durationMin": 5
}
Champ	Type	Notes
instruction	string (requis)	
durationMin	int (≥0) | null	optionnel
Unités (Unit)
G, KG, ML, CL, L, PIECE, CUILLERE_A_CAFE, CUILLERE_A_SOUPE, PINCEE.

Règles d'import
Validation Zod : recipeJsonArraySchema refuse les champs obligatoires manquants et les slugs invalides.

Upsert : matching id → slug. Un id inconnu dans le workspace crée une nouvelle recette (le id fourni n'est PAS utilisé comme PK — Prisma génère un nouveau cuid).

Refs ingrédients : tout ingredientId doit exister dans le workspace courant (Ingredient.workspaceId === workspaceId). Cross-workspace → erreur ligne + recette skipped.

Doublons de slug : si deux entrées du même JSON partagent le même slug, la seconde écrase la première (upsert). Aucun error, mais tu perdras une recette.

Rollback : pas de rollback global. Chaque recette est créée/mise à jour dans sa propre transaction. Une recette invalide n'affecte pas les autres.

Suppression : les recettes existantes non présentes dans le JSON ne sont pas supprimées. L'import est purement additif/updatif.

Résultat d'import (ImportRecipeResult)
ts
{
  created: number,   // recettes créées
  updated: number,   // recettes mises à jour
  skipped: number,   // recettes ignorées (erreur)
  errors: {
    index: number,   // position dans le JSON (0-based)
    slug?: string,   // slug de la ligne en erreur (si disponible)
    message: string  // ex: "Ingrédient « Farine » introuvable dans ce workspace."
  }[]
}
Exemple complet
json
[
  {
    "title": "Crêpes",
    "slug": "crepes",
    "description": "Crêpes fines et moelleuses",
    "category": "dessert",
    "cuisine": "française",
    "difficulty": "EASY",
    "status": "PUBLISHED",
    "RecipeCategories": ["Végétarien"],
    "servings": 4,
    "yieldQuantity": 12,
    "yieldUnit": "PIECE",
    "prepMinutes": 10,
    "cookMinutes": 20,
    "ingredients": [
      { "name": "Farine", "quantity": 250, "unit": "G" },
      { "name": "Œufs", "quantity": 3, "unit": "PIECE" },
      { "name": "Lait", "quantity": 500, "unit": "ML" }
    ],
    "steps": [
      { "instruction": "Mélanger farine et œufs.", "durationMin": 2 },
      { "instruction": "Ajouter le lait petit à petit.", "durationMin": 3 },
      { "instruction": "Cuire 1 min par face.", "durationMin": 15 }
    ]
  }
]



Export
L'export (exportRecipesToJson dans lib/recipe/json-export.ts) produit un tableau conforme à ce format à partir des RecipeRow du workspace. Les champs createdAt, updatedAt, deletedAt et unitEstimatedCost ne sont pas exportés — ils sont recalculés côté serveur à l'import (le coût à partir des ingrédients liés).

text

---

