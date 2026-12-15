/*
path :           components/shared/LoadingState.tsx
tag :            ["ui", "shared", "loading", "skeleton"]
projectId :      <UltimateBaseApp>
type :           component
generic :        true

role :           Skeleton loader contextuel : "list" | "grid" | "form" | "detail".
                 Reflète la structure finale pour éviter le saut de mise en page.
                 Utilisable comme fallback dans app/[feature]/loading.tsx.

flow :           (variant, rows) → structure Skeleton adaptée.

ecosystem :      SharedUI = [ ... tableau complet ]
relatedFiles :   ["@/components/shared/EmptyState.tsx", "@/components/shared/ErrorState.tsx"]
imports :        ["@/components/ui/skeleton"]
exports :        ["LoadingState", "LoadingStateVariant", "LoadingStateProps"]
useBy :          ["@/app/[feature]/loading.tsx", "@/components/allergen/AllergenList.tsx"]

userStories :    ["*en tant qu'utilisateur je veux voir un chargement fidèle à la structure finale"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

import { Skeleton } from "@/components/ui/skeleton";

export type LoadingStateVariant = "list" | "grid" | "form" | "detail";

export type LoadingStateProps = {
  variant?: LoadingStateVariant;
  rows?: number;
  className?: string;
};

export function LoadingState({
  variant = "list",
  rows = 5,
  className,
}: LoadingStateProps) {
  if (variant === "grid") {
    return (
      <div
        className={`grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 ${
          className ?? ""
        }`}
      >
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="space-y-2 rounded-md border p-4">
            <Skeleton className="h-5 w-2/3" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-1/2" />
          </div>
        ))}
      </div>
    );
  }

  if (variant === "form") {
    return (
      <div className={`space-y-4 ${className ?? ""}`}>
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="space-y-1.5">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-11 w-full" />
          </div>
        ))}
      </div>
    );
  }

  if (variant === "detail") {
    return (
      <div className={`space-y-6 ${className ?? ""}`}>
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="space-y-2">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-6 w-full max-w-md" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div
      role="status"
      aria-label="Chargement"
      className={`space-y-2 ${className ?? ""}`}
    >
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex items-center gap-3 rounded-md border p-3">
          <Skeleton className="h-10 w-10 rounded-full" />
          <div className="flex-1 space-y-1.5">
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-3 w-1/3" />
          </div>
        </div>
      ))}
    </div>
  );
}