/*
path :           app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe-json-import.tsx
tag :            ["component", "recipe", "json", "import", "ai", "client"]
projectId:       <UltimateBaseApp>
type :           component
generic:         false

role:            Panneau d'import JSON pour créer une recette complète
                 (métadonnées + ingrédients + étapes) en collant un JSON
                 généré par une IA. Boutons : « Copier le modèle »,
                 « Charger le modèle », « Importer ». Le modèle contient
                 la structure de Recipe + les listes de référence
                 (allergènes, ingrédients avec leurs allergènes, enums
                 Unit / Difficulty / Status).
                 IMPORTANT : `recipeIngredientSchema.quantity` est
                 `.nullable()` (PAS `.nullish()`) → la clé est REQUISE
                 dans le JSON (valeur `number` ou `null`). Le modèle
                 l'inclut systématiquement pour éviter l'erreur
                 « Required » de Zod.
                 Le formulaire manuel (RecipeForm) reste disponible en
                 dessous sur la page new.
flow:            useEffect → listAllergensAction() + listIngredientsAction()
                 → buildModel() → Copier / Charger / Importer →
                 JSON.parse → extraction `.recipe` si présent →
                 createRecipeAction → redirect vers /recipe/[slug] si ok.
ecosystem:       Recipe = [
                   "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/new/page.tsx",
                   "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe-json-import.tsx",
                 ]
relatedFiles:    ["@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/recipe.ts",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/allergen.ts",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/ingredient.repo.ts",
                  "@/lib/validations/recipe.ts"]
imports:         ["react", "next/navigation", "lucide-react",
                  "@/components/ui/button", "@/components/ui/textarea",
                  "@/components/ui/card", "@/lib/utils",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/recipe",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/allergen",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/ingredient.repo",
                  "sonner"]
exports:         ["RecipeJsonImport"]
useBy:           ["@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/new/page.tsx"]

userStories:     ["*en tant qu'utilisateur je veux copier un modèle JSON prêt pour une IA",
                  "*en tant qu'utilisateur je veux importer une recette complète depuis un JSON généré par IA",
                  "*en tant qu'utilisateur je veux que l'IA dispose des IDs et allergènes des ingrédients pour créer une recette réelle"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  ClipboardCopy,
  FileJson,
  Upload,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import {
  createRecipeAction,
  updateRecipeAction,
} from "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/recipe";
import { listAllergensAction } from "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/allergen";
import { listIngredientsAction } from "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/ingredient.repo";

const UNIT_VALUES = [
  "G",
  "KG",
  "ML",
  "CL",
  "L",
  "PIECE",
  "CUILLERE_A_CAFE",
  "CUILLERE_A_SOUPE",
  "PINCEE",
] as const;

const DIFFICULTY_VALUES = ["EASY", "MEDIUM", "HARD"] as const;
const STATUS_VALUES = ["DRAFT", "PUBLISHED", "ARCHIVED"] as const;

type AllergenRef = { id: string; name: string; description: string | null };
type IngredientRef = {
  id: string;
  name: string;
  defaultUnit: string | null;
  unitPrice: number;
  allergens: string[];
};

export type RecipeJsonImportProps = {
  wslug: string;
  tslug: string;
  /** "edit" + recipeId → updateRecipeAction au lieu de create. */
  mode?: "create" | "edit";
  recipeId?: string;
};

export function RecipeJsonImport({
  wslug,
  tslug,
  mode = "create",
  recipeId,
}: RecipeJsonImportProps) {
  const router = useRouter();
  const [allergens, setAllergens] = React.useState<AllergenRef[]>([]);
  const [ingredients, setIngredients] = React.useState<IngredientRef[]>([]);
  const [loadingRefs, setLoadingRefs] = React.useState(true);
  const [json, setJson] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [pending, setPending] = React.useState(false);

  React.useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [a, i] = await Promise.all([
          listAllergensAction(),
          listIngredientsAction(),
        ]);
        if (cancelled) return;
        setAllergens(
          a.map((x) => ({
            id: x.id,
            name: x.name,
            description: x.description ?? null,
          })),
        );
        setIngredients(
          i.map((x) => ({
            id: x.id,
            name: x.name,
            defaultUnit: x.defaultUnit ?? null,
            unitPrice: Number(x.unitPrice),
            allergens: x.allergens.map((al) => al.name),
          })),
        );
      } finally {
        if (!cancelled) setLoadingRefs(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const buildModel = React.useCallback(() => {
    const model = {
      _instructions:
        "Remplissez le champ `recipe`. Règles : (1) `difficulty` ∈ difficulties, `status` ∈ statuses, `unit`/`yieldUnit` ∈ units ; (2) pour référencer un ingrédient existant, mettez son `id` dans `ingredientId` (les allergènes de l'ingrédient sont alors hérités par la recette) ; (3) pour un ingrédient libre, mettez `ingredientId: null` — la recette n'héritera d'AUCUN allergène de cet ingrédient ; (4) `quantity` est REQUIS pour chaque ingrédient (nombre ou null) ; (5) ne fournissez pas de `slug` (généré automatiquement) ni d'`id` d'ingrédient de recette (généré côté serveur). Renvoyez le JSON complet, sans commentaire.",
      _references: {
        allergens,
        ingredients,
        units: UNIT_VALUES,
        difficulties: DIFFICULTY_VALUES,
        statuses: STATUS_VALUES,
      },
      recipe: {
        title: "Titre de la recette",
        description: "Courte description appétissante",
        category: "plat",
        cuisine: "française",
        difficulty: "MEDIUM",
        language: "fr",
        servings: 4,
        yieldQuantity: 4,
        yieldUnit: "PIECE",
        unitEstimatedCost: null,
        prepMinutes: 15,
        cookMinutes: 30,
        status: "DRAFT",
        imageUrl: null,
        ingredients: [
          {
            name: "Farine",
            description: "T55",
            quantity: 250,
            unit: "G",
            ingredientId: null,
          },
        ],
        steps: [
          { instruction: "Mélanger les ingrédients secs.", durationMin: 2 },
          {
            instruction:
              "Ajouter l'eau puis pétrir jusqu'à obtenir une pâte lisse.",
            durationMin: 5,
          },
        ],
      },
    };
    return JSON.stringify(model, null, 2);
  }, [allergens, ingredients]);

  const handleCopyModel = async () => {
    if (loadingRefs) {
      toast.error("Chargement des référentiels, réessayez dans un instant.");
      return;
    }
    try {
      await navigator.clipboard.writeText(buildModel());
      toast.success("Modèle JSON copié dans le presse-papiers");
    } catch {
      toast.error("Copie impossible (permission navigateur ?)");
    }
  };

  const handleLoadModel = () => {
    if (loadingRefs) {
      toast.error("Chargement des référentiels, réessayez dans un instant.");
      return;
    }
    setJson(buildModel());
    setError(null);
  };

  const handleImport = async () => {
    setError(null);
    if (!json.trim()) {
      setError("Collez un JSON avant d'importer.");
      return;
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(json);
    } catch (e) {
      setError(
        "JSON invalide : " + (e instanceof Error ? e.message : "syntaxe"),
      );
      return;
    }

    const isWrapper =
      parsed !== null &&
      typeof parsed === "object" &&
      "recipe" in parsed &&
      typeof (parsed as { recipe: unknown }).recipe === "object";
    const payload = isWrapper
      ? (parsed as { recipe: unknown }).recipe
      : parsed;

    setPending(true);
    try {
      const result =
        mode === "edit" && recipeId
          ? await updateRecipeAction(wslug, tslug, {
              id: recipeId,
              ...(payload as object),
            })
          : await createRecipeAction(wslug, tslug, payload);

      if (result.success) {
        toast.success(
          mode === "edit" ? "Recette mise à jour" : "Recette créée",
        );
        router.push(
          `/business/workspace/${wslug}/teams/${tslug}/recipe/${result.data.slug}`,
        );
        router.refresh();
        return;
      }

      const details = result.fieldErrors
        ? " — " + JSON.stringify(result.fieldErrors, null, 2)
        : "";
      setError(result.error + details);
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Erreur inattendue à l'import.",
      );
    } finally {
      setPending(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <FileJson className="h-4 w-4" aria-hidden />
          Importer depuis un JSON (IA)
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleCopyModel}
            disabled={loadingRefs}
          >
            <ClipboardCopy className="h-4 w-4" aria-hidden />
            Copier le modèle
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleLoadModel}
            disabled={loadingRefs}
          >
            <FileJson className="h-4 w-4" aria-hidden />
            Charger le modèle
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={handleImport}
            disabled={pending || !json.trim()}
          >
            <Upload className="h-4 w-4" aria-hidden />
            {pending
              ? "Import…"
              : mode === "edit"
                ? "Mettre à jour"
                : "Créer la recette"}
          </Button>
        </div>

        <p className="text-xs text-muted-foreground">
          {loadingRefs
            ? "Chargement des allergènes et ingrédients de référence…"
            : `Modèle prêt : ${allergens.length} allergène(s), ${ingredients.length} ingrédient(s) référencé(s), 9 Unit, 3 Difficulty, 3 Status. Copiez-le, donnez-le à une IA, collez le JSON modifié ci-dessous et importez.`}
        </p>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-md border border-destructive/40 bg-destructive/5 p-3 text-xs text-destructive"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
            <pre className="whitespace-pre-wrap font-mono">{error}</pre>
          </div>
        )}

        <Textarea
          value={json}
          onChange={(e) => {
            setJson(e.target.value);
            setError(null);
          }}
          placeholder="Collez ici le JSON renvoyé par l'IA (modèle complété)…"
          rows={22}
          className="font-mono text-xs"
          spellCheck={false}
        />

        <p className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
          <CheckCircle2 className="h-3 w-3" aria-hidden />
          Le JSON peut être l&apos;objet complet (avec{" "}
          <code>_references</code> et <code>recipe</code>) ou directement le
          contenu de <code>recipe</code>.
        </p>
      </CardContent>
    </Card>
  );
}