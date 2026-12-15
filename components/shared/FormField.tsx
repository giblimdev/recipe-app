/*
path :           components/shared/FormField.tsx
tag :            ["ui", "shared", "form", "a11y"]
projectId :      <UltimateBaseApp>
type :           component
generic :        true

role :           Wrapper label + champ + hint + erreur. Compatible Server
                 Component (pas de state). Le parent passe un input avec le
                 bon id et les bons aria-* (aria-invalid, aria-describedby).
                 Fournit la cohérence visuelle et l'annonce d'erreurs.

flow :           (props) → Label + children + hint/error <p>.

ecosystem :      SharedUI = [ ... tableau complet ]
relatedFiles :   ["@/components/shared/JsonEditor.tsx"]
imports :        ["react", "@/components/ui/label"]
exports :        ["FormField", "FormFieldProps"]
useBy :          ["@/components/allergen/FormAllergen.tsx", "@/components/recipe/RecipeForm.tsx", "@/components/workspace/CreateWorkspaceForm.tsx"]

userStories :    ["*en tant qu'utilisateur je veux des erreurs et hints cohérents sur tous les champs"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

import * as React from "react";
import { Label } from "@/components/ui/label";

export type FormFieldProps = {
  htmlFor: string;
  label: string;
  required?: boolean;
  hint?: string;
  error?: string | string[];
  children: React.ReactNode;
  className?: string;
};

export function FormField({
  htmlFor,
  label,
  required = false,
  hint,
  error,
  children,
  className,
}: FormFieldProps) {
  const errorList = Array.isArray(error) ? error : error ? [error] : [];
  const hasError = errorList.length > 0;

  return (
    <div className={className ?? "flex flex-col gap-1.5"}>
      <Label htmlFor={htmlFor} className="text-sm font-medium">
        {label}
        {required && (
          <span aria-hidden="true" className="ml-0.5 text-destructive">
            *
          </span>
        )}
      </Label>
      {children}
      {hint && !hasError && (
        <p id={`${htmlFor}-hint`} className="text-xs text-muted-foreground">
          {hint}
        </p>
      )}
      {hasError && (
        <p
          id={`${htmlFor}-error`}
          role="alert"
          className="text-xs text-destructive"
        >
          {errorList.join(" • ")}
        </p>
      )}
    </div>
  );
}