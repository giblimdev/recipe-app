/*
path :           components/shared/ErrorState.tsx
tag :            ["ui", "shared", "error", "retry", "a11y"]
projectId :      <UltimateBaseApp>
type :           component
generic :        true

role :           État d'erreur avec titre, message, bouton "Réessayer" et bloc
                 "Détails" repliable pour les informations techniques.
                 role="alert" pour annonce lecteur d'écran.

flow :           (props) → alert + optional retry + optional collapsible details.

ecosystem :      SharedUI = [ ... tableau complet ]
relatedFiles :   ["@/components/shared/EmptyState.tsx", "@/app/[feature]/error.tsx"]
imports :        ["react", "lucide-react", "@/components/ui/button"]
exports :        ["ErrorState", "ErrorStateProps"]
useBy :          ["@/app/[feature]/error.tsx", "@/components/allergen/AllergenList.tsx"]

userStories :    ["*en tant qu'utilisateur je veux un message clair et un bouton pour réessayer"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";
// "use client" requis : état local d'ouverture/fermeture du bloc Détails + onClick retry.

import { useState } from "react";
import { AlertCircle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

export type ErrorStateProps = {
  title?: string;
  message?: string;
  details?: string;
  onRetry?: () => void;
  className?: string;
};

export function ErrorState({
  title = "Une erreur est survenue",
  message,
  details,
  onRetry,
  className,
}: ErrorStateProps) {
  const [showDetails, setShowDetails] = useState(false);

  return (
    <div
      role="alert"
      className={`flex flex-col items-center justify-center gap-3 rounded-md border border-destructive/30 bg-destructive/5 p-6 text-center ${
        className ?? ""
      }`}
    >
      <AlertCircle className="h-8 w-8 text-destructive" aria-hidden="true" />
      <h3 className="text-base font-medium">{title}</h3>
      {message && (
        <p className="max-w-md text-sm text-muted-foreground">{message}</p>
      )}
      {onRetry && (
        <Button type="button" variant="outline" onClick={onRetry} className="h-11">
          <RefreshCw className="mr-2 h-4 w-4" aria-hidden="true" />
          Réessayer
        </Button>
      )}
      {details && (
        <div className="w-full max-w-md text-left">
          <Button
            type="button"
            variant="link"
            size="sm"
            onClick={() => setShowDetails((s) => !s)}
            aria-expanded={showDetails}
          >
            {showDetails ? "Masquer les détails" : "Détails"}
          </Button>
          {showDetails && (
            <pre className="mt-2 overflow-x-auto rounded bg-muted p-2 font-mono text-xs text-muted-foreground">
              {details}
            </pre>
          )}
        </div>
      )}
    </div>
  );
}