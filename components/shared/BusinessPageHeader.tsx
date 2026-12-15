/*
path :           components/shared/BusinessPageHeader.tsx
tag :            ["ui", "shared", "header", "layout", "breadcrumb", "accent", "icon", "badges"]
projectId :      <UltimateBaseApp>
type :           component
generic :        true

role :           En-tête de page métier (sticky). Rend un titre, une
                 description optionnelle, un breadcrumb (via PageBreadcrumb),
                 un slot d'actions, un slot de badges, une icône optionnelle
                 et une couleur d'accent (tone) qui teinte l'icône.
                 Compatible Server Component (aucun hook client).

                 Design hiérarchisé :
                 - Breadcrumb discret en haut (optionnel).
                 - Icône dans une pastille teintée (11×11) si fournie.
                 - Titre bold + tracking-tight (text-2xl → sm:text-3xl).
                 - Description en muted (text-sm → sm:text-base), max-w-3xl
                   pour éviter les lignes trop longues.
                 - Badges optionnels sous la description (count, statut…).
                 - Actions shrink-0 alignées en haut à droite sur desktop,
                   sous le titre sur mobile.

                 ⚠️ Rétrocompat : les 5 props existantes (title, description,
                 breadcrumb, actions, className) fonctionnent inchangées.
                 Nouvelles props optionnelles : icon, tone, badges.

flow :           (props) → header sticky avec breadcrumb + bloc titre
                 (icône + titre + description + badges) + actions.

ecosystem :      SharedUI = [
                   "@/components/shared/BusinessPageHeader.tsx",
                   "@/components/shared/ConfirmDialog.tsx",
                   "@/components/shared/DeleteDialog.tsx",
                   "@/components/shared/EmptyState.tsx",
                   "@/components/shared/ErrorState.tsx",
                   "@/components/shared/FormField.tsx",
                   "@/components/shared/JsonEditor.tsx",
                   "@/components/shared/LoadingState.tsx",
                   "@/components/shared/PageActions.tsx",
                   "@/components/shared/PageBreadcrumb.tsx",
                   "@/components/shared/SearchInput.tsx",
                   "@/components/shared/SortSelect.tsx",
                   "@/components/shared/StatusBadge.tsx",
                   "@/components/shared/ViewToggle.tsx",
                 ]
relatedFiles :   ["@/components/shared/PageBreadcrumb.tsx", "@/components/shared/PageActions.tsx", "@/components/shared/AccentCard.tsx"]
imports :        ["react", "@/components/shared/PageBreadcrumb", "@/components/shared/AccentCard"]
exports :        ["BusinessPageHeader", "BusinessPageHeaderProps"]
useBy :          ["@/app/business/workspaces/[feature]/page.tsx", "@/app/superadmin/[feature]/page.tsx"]

userStories :    ["*en tant qu'utilisateur je veux un en-tête de page cohérent avec titre et actions",
                  "*en tant qu'utilisateur je veux pouvoir distinguer visuellement le domaine d'une page (icône + couleur)"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

import * as React from "react";
import {
  PageBreadcrumb,
  type BreadcrumbItem,
} from "@/components/shared/PageBreadcrumb";
import type { AccentTone } from "@/components/shared/AccentCard";

/* ------------------------------------------------------------------ */
/* Map tone → classes de la pastille d'icône (aligné AccentCard)      */
/* ------------------------------------------------------------------ */

const ICON_TONE: Record<AccentTone, string> = {
  slate:
    "bg-slate-100 text-slate-700 dark:bg-slate-900/60 dark:text-slate-300",
  red: "bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300",
  orange:
    "bg-orange-100 text-orange-700 dark:bg-orange-950/60 dark:text-orange-300",
  amber:
    "bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300",
  yellow:
    "bg-yellow-100 text-yellow-800 dark:bg-yellow-950/60 dark:text-yellow-300",
  lime: "bg-lime-100 text-lime-800 dark:bg-lime-950/60 dark:text-lime-300",
  green:
    "bg-green-100 text-green-700 dark:bg-green-950/60 dark:text-green-300",
  emerald:
    "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300",
  teal: "bg-teal-100 text-teal-700 dark:bg-teal-950/60 dark:text-teal-300",
  cyan: "bg-cyan-100 text-cyan-700 dark:bg-cyan-950/60 dark:text-cyan-300",
  sky: "bg-sky-100 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300",
  blue: "bg-blue-100 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300",
  indigo:
    "bg-indigo-100 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300",
  violet:
    "bg-violet-100 text-violet-700 dark:bg-violet-950/60 dark:text-violet-300",
  purple:
    "bg-purple-100 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300",
  fuchsia:
    "bg-fuchsia-100 text-fuchsia-700 dark:bg-fuchsia-950/60 dark:text-fuchsia-300",
  pink: "bg-pink-100 text-pink-700 dark:bg-pink-950/60 dark:text-pink-300",
  rose: "bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300",
};

/* ------------------------------------------------------------------ */
/* Component                                                           */
/* ------------------------------------------------------------------ */

export type BusinessPageHeaderProps = {
  title: string;
  description?: string;
  breadcrumb?: BreadcrumbItem[];
  actions?: React.ReactNode;
  className?: string;
  /** Icône décorative affichée dans une pastille teintée par `tone`. */
  icon?: React.ReactNode;
  /** Couleur d'accent (défaut : slate). Teinte uniquement la pastille d'icône. */
  tone?: AccentTone;
  /** Slot pour badges/indicateurs sous la description (count, statut…). */
  badges?: React.ReactNode;
};

export function BusinessPageHeader({
  title,
  description,
  breadcrumb,
  actions,
  className,
  icon,
  tone = "slate",
  badges,
}: BusinessPageHeaderProps) {
  return (
    <header
      className={`sticky top-0 z-10 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80 ${
        className ?? ""
      }`}
    >
      <div className="flex flex-col gap-3 px-4 py-4 sm:px-6 sm:py-5">
        {breadcrumb && breadcrumb.length > 0 && (
          <PageBreadcrumb items={breadcrumb} />
        )}

        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex min-w-0 items-start gap-3">
            {icon && (
              <div
                className={`flex size-11 shrink-0 items-center justify-center rounded-lg ${ICON_TONE[tone]}`}
                aria-hidden="true"
              >
                {icon}
              </div>
            )}

            <div className="min-w-0 flex-1">
              <h1 className="truncate text-2xl font-bold tracking-tight sm:text-3xl">
                {title}
              </h1>
              {description && (
                <p className="mt-1.5 max-w-3xl text-sm text-muted-foreground sm:text-base">
                  {description}
                </p>
              )}
              {badges && (
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  {badges}
                </div>
              )}
            </div>
          </div>

          {actions && (
            <div className="flex shrink-0 flex-wrap items-center gap-2">
              {actions}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}