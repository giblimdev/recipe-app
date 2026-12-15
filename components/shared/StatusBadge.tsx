/*
path :           components/shared/StatusBadge.tsx
tag :            ["ui", "shared", "badge", "status", "a11y"]
projectId :      <UltimateBaseApp>
type :           component
generic :        true

role :           Badge de statut sémantique : neutral | success | warning |
                 danger | info. role="status" pour annonce lecteur d'écran.
                 Couleurs via classes Tailwind sémantiques (@theme étendu).

flow :           (label, tone) → Badge shadcn avec classes conditionnelles.

ecosystem :      SharedUI = [ ... tableau complet ]
relatedFiles :   ["@/components/shared/FormField.tsx"]
imports :        ["@/components/ui/badge"]
exports :        ["StatusBadge", "StatusBadgeTone", "StatusBadgeProps"]
useBy :          ["@/components/allergen/AllergenList.tsx", "@/components/workspace/WorkspaceCard.tsx", "@/components/recipe/RecipeCard.tsx"]

userStories :    ["*en tant qu'utilisateur je veux distinguer rapidement le statut d'une ressource"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

import { Badge } from "@/components/ui/badge";

export type StatusBadgeTone =
  | "neutral"
  | "success"
  | "warning"
  | "danger"
  | "info";

export type StatusBadgeProps = {
  label: string;
  tone?: StatusBadgeTone;
  className?: string;
};

const TONE_CLASSES: Record<StatusBadgeTone, string> = {
  neutral: "border-muted bg-muted text-muted-foreground",
  success: "border-emerald-200 bg-emerald-100 text-emerald-800",
  warning: "border-amber-200 bg-amber-100 text-amber-800",
  danger: "border-destructive/30 bg-destructive/10 text-destructive",
  info: "border-sky-200 bg-sky-100 text-sky-800",
};

export function StatusBadge({
  label,
  tone = "neutral",
  className,
}: StatusBadgeProps) {
  return (
    <Badge
      variant="outline"
      role="status"
      className={`${TONE_CLASSES[tone]} ${className ?? ""}`}
    >
      {label}
    </Badge>
  );
}