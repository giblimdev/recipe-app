/*
path :           app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/recipe/loading-skeleton.tsx
tag :            ["component", "recipe", "loading", "skeleton", "ux", "server"]
projectId:       <UltimateBaseApp>
type:            component
generic:         true

role:            Squelettes de chargement par contexte : carte (liste),
                 liste (grille responsive) et formulaire (champs + étapes).
                 Server components purs — destinés à être utilisés dans les
                 loading.tsx de route pour afficher la structure pendant le
                 fetch serveur, évitant le "flash de page blanche".
                 Reproduisent les dimensions réelles pour limiter le layout
                 shift (CLS).

flow:            <RecipeCardSkeleton /> répété dans <RecipeListSkeleton count>
                 par <RecipeLoading />. <RecipeFormSkeleton /> dans
                 recipe/new/loading.tsx. Utilise animate-pulse + bg-muted,
                 sans composant Skeleton externe pour éviter une dépendance.

ecosystem:       Recipe = [ (même tableau que image-upload.tsx) ]
relatedFiles:    []
imports:         ["@/lib/utils"]
exports:         ["RecipeCardSkeleton",
                  "RecipeListSkeleton",
                  "RecipeFormSkeleton",
                  "RecipeDetailSkeleton"]
useBy:           ["@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/loading.tsx",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/new/loading.tsx",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/[rslug]/loading.tsx"]

userStories:     ["*en tant qu'utilisateur je veux voir une structure pendant le chargement pour ne pas croire que la page est cassée"]
status:          planned
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

import { cn } from "@/lib/utils";

function Skeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn("animate-pulse rounded-md bg-muted", className)}
    />
  );
}

export function RecipeCardSkeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "flex flex-col overflow-hidden rounded-lg border bg-card",
        className,
      )}
    >
      <Skeleton className="aspect-video w-full rounded-none" />
      <div className="flex flex-col gap-3 p-4">
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
        <div className="flex gap-2">
          <Skeleton className="h-5 w-16 rounded-full" />
          <Skeleton className="h-5 w-16 rounded-full" />
        </div>
      </div>
    </div>
  );
}

export function RecipeListSkeleton({
  count = 6,
  className,
}: {
  count?: number;
  className?: string;
}) {
  return (
    <div
      role="status"
      aria-label="Chargement des recettes"
      className={cn(
        "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3",
        className,
      )}
    >
      {Array.from({ length: count }).map((_, index) => (
        <RecipeCardSkeleton key={index} />
      ))}
    </div>
  );
}

export function RecipeFormSkeleton({ className }: { className?: string }) {
  return (
    <div
      role="status"
      aria-label="Chargement du formulaire"
      className={cn("flex flex-col gap-6", className)}
    >
      <div className="flex flex-col gap-2">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-10 w-full" />
      </div>
      <div className="flex flex-col gap-2">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-24 w-full" />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="flex flex-col gap-2">
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-10 w-full" />
          </div>
        ))}
      </div>
      <div className="flex flex-col gap-3">
        <Skeleton className="h-4 w-32" />
        {Array.from({ length: 3 }).map((_, index) => (
          <div key={index} className="flex gap-2">
            <Skeleton className="h-10 flex-1" />
            <Skeleton className="h-10 w-24" />
            <Skeleton className="h-10 w-10" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function RecipeDetailSkeleton({ className }: { className?: string }) {
  return (
    <div
      role="status"
      aria-label="Chargement de la recette"
      className={cn("flex flex-col gap-6", className)}
    >
      <Skeleton className="aspect-video w-full rounded-lg" />
      <div className="flex flex-col gap-2">
        <Skeleton className="h-8 w-2/3" />
        <Skeleton className="h-4 w-1/3" />
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="flex flex-col gap-3 lg:col-span-1">
          <Skeleton className="h-5 w-24" />
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={index} className="h-4 w-full" />
          ))}
        </div>
        <div className="flex flex-col gap-3 lg:col-span-2">
          <Skeleton className="h-5 w-24" />
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-16 w-full" />
          ))}
        </div>
      </div>
    </div>
  );
}