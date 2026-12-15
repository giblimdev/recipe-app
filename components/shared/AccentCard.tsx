/*
path :           components/shared/AccentCard.tsx
tag :            ["shared", "card", "accent", "tone", "link", "button", "surface", "client"]
projectId :      <UltimateBaseApp>
type :           component
generic :        true

role :           Deux composants partagés de surface colorée :
                 - AccentCard : card interactive structurée (icône + title +
                   subtitle + rightSlot + chevron auto), modes href/onClick/div.
                 - CardSurface : conteneur coloré libre (bordure gauche) pour
                   cartes de contenu complexes (WorkspaceCard, TeamCard,
                   IngredientCard, MenuCard…). Supporte href → Link,
                   onClick → button, sinon div. Le hover teinté est ajouté
                   automatiquement si interactif.
                 Palette de 18 tons Tailwind alignée (slate + 17 chromatiques),
                 dark mode natif sur chaque ton.

flow :           props → TONE_STYLES[tone] → classes Tailwind → wrapper
                 (Link/button/div) → contenu.

ecosystem :      Shared = [
                   "@/components/shared/AccentCard.tsx",
                   "@/components/shared/BusinessPageHeader.tsx",
                   "@/components/shared/DeleteDialog.tsx",
                   "@/components/shared/FormField.tsx",
                   "@/components/shared/StatusBadge.tsx",
                 ]
relatedFiles :   ["@/components/shared/StatusBadge.tsx"]
imports :        ["react", "next/link", "lucide-react"]
exports :        ["AccentCard", "CardSurface", "AccentTone"]
useBy :          ["@/components/workspaces/WorkspaceDetailView.tsx", "@/components/workspaces/WorkspaceCard.tsx", "@/components/team/TeamCard.tsx", "@/components/ingredient/IngredientCard.tsx", "@/components/menu/MenuCard.tsx"]

userStories :    ["*en tant qu'utilisateur je veux distinguer visuellement les types de ressources dans les cards et listes",
                  "*en tant que dev je veux un composant card coloré réutilisable dans toute l'app"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";

export type AccentTone =
  | "slate"
  | "red"
  | "orange"
  | "amber"
  | "yellow"
  | "lime"
  | "green"
  | "emerald"
  | "teal"
  | "cyan"
  | "sky"
  | "blue"
  | "indigo"
  | "violet"
  | "purple"
  | "fuchsia"
  | "pink"
  | "rose";

type ToneStyle = { border: string; iconBg: string; hover: string };

const TONE_STYLES: Record<AccentTone, ToneStyle> = {
  slate: {
    border: "border-l-slate-400",
    iconBg: "bg-slate-100 text-slate-700 dark:bg-slate-900/60 dark:text-slate-300",
    hover: "hover:bg-slate-50/60 dark:hover:bg-slate-900/30",
  },
  red: {
    border: "border-l-red-500",
    iconBg: "bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300",
    hover: "hover:bg-red-50/60 dark:hover:bg-red-950/30",
  },
  orange: {
    border: "border-l-orange-500",
    iconBg: "bg-orange-100 text-orange-700 dark:bg-orange-950/60 dark:text-orange-300",
    hover: "hover:bg-orange-50/60 dark:hover:bg-orange-950/30",
  },
  amber: {
    border: "border-l-amber-500",
    iconBg: "bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300",
    hover: "hover:bg-amber-50/60 dark:hover:bg-amber-950/30",
  },
  yellow: {
    border: "border-l-yellow-500",
    iconBg: "bg-yellow-100 text-yellow-800 dark:bg-yellow-950/60 dark:text-yellow-300",
    hover: "hover:bg-yellow-50/60 dark:hover:bg-yellow-950/30",
  },
  lime: {
    border: "border-l-lime-500",
    iconBg: "bg-lime-100 text-lime-800 dark:bg-lime-950/60 dark:text-lime-300",
    hover: "hover:bg-lime-50/60 dark:hover:bg-lime-950/30",
  },
  green: {
    border: "border-l-green-500",
    iconBg: "bg-green-100 text-green-700 dark:bg-green-950/60 dark:text-green-300",
    hover: "hover:bg-green-50/60 dark:hover:bg-green-950/30",
  },
  emerald: {
    border: "border-l-emerald-500",
    iconBg: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300",
    hover: "hover:bg-emerald-50/60 dark:hover:bg-emerald-950/30",
  },
  teal: {
    border: "border-l-teal-500",
    iconBg: "bg-teal-100 text-teal-700 dark:bg-teal-950/60 dark:text-teal-300",
    hover: "hover:bg-teal-50/60 dark:hover:bg-teal-950/30",
  },
  cyan: {
    border: "border-l-cyan-500",
    iconBg: "bg-cyan-100 text-cyan-700 dark:bg-cyan-950/60 dark:text-cyan-300",
    hover: "hover:bg-cyan-50/60 dark:hover:bg-cyan-950/30",
  },
  sky: {
    border: "border-l-sky-500",
    iconBg: "bg-sky-100 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300",
    hover: "hover:bg-sky-50/60 dark:hover:bg-sky-950/30",
  },
  blue: {
    border: "border-l-blue-500",
    iconBg: "bg-blue-100 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300",
    hover: "hover:bg-blue-50/60 dark:hover:bg-blue-950/30",
  },
  indigo: {
    border: "border-l-indigo-500",
    iconBg: "bg-indigo-100 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300",
    hover: "hover:bg-indigo-50/60 dark:hover:bg-indigo-950/30",
  },
  violet: {
    border: "border-l-violet-500",
    iconBg: "bg-violet-100 text-violet-700 dark:bg-violet-950/60 dark:text-violet-300",
    hover: "hover:bg-violet-50/60 dark:hover:bg-violet-950/30",
  },
  purple: {
    border: "border-l-purple-500",
    iconBg: "bg-purple-100 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300",
    hover: "hover:bg-purple-50/60 dark:hover:bg-purple-950/30",
  },
  fuchsia: {
    border: "border-l-fuchsia-500",
    iconBg: "bg-fuchsia-100 text-fuchsia-700 dark:bg-fuchsia-950/60 dark:text-fuchsia-300",
    hover: "hover:bg-fuchsia-50/60 dark:hover:bg-fuchsia-950/30",
  },
  pink: {
    border: "border-l-pink-500",
    iconBg: "bg-pink-100 text-pink-700 dark:bg-pink-950/60 dark:text-pink-300",
    hover: "hover:bg-pink-50/60 dark:hover:bg-pink-950/30",
  },
  rose: {
    border: "border-l-rose-500",
    iconBg: "bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300",
    hover: "hover:bg-rose-50/60 dark:hover:bg-rose-950/30",
  },
};

/* ------------------------------------------------------------------ */
/* AccentCard — card interactive structurée                           */
/* ------------------------------------------------------------------ */

export type AccentCardProps = {
  tone?: AccentTone;
  icon?: ReactNode;
  title?: string;
  subtitle?: string;
  href?: string;
  onClick?: () => void;
  rightSlot?: ReactNode;
  className?: string;
  children?: ReactNode;
};

export function AccentCard({
  tone = "slate",
  icon,
  title,
  subtitle,
  href,
  onClick,
  rightSlot,
  className = "",
  children,
}: AccentCardProps) {
  const t = TONE_STYLES[tone];
  const interactive = Boolean(href || onClick);
  const hasHeader = Boolean(icon || title || subtitle);
  const headerOnly = hasHeader && !children;

  const inner = (
    <>
      {hasHeader && (
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            {icon && (
              <span
                className={`flex size-10 shrink-0 items-center justify-center rounded-md ${t.iconBg}`}
              >
                {icon}
              </span>
            )}
            {(title || subtitle) && (
              <div className="flex min-w-0 flex-col">
                {title && (
                  <span className="truncate text-sm font-medium">{title}</span>
                )}
                {subtitle && (
                  <span className="truncate text-xs text-muted-foreground">
                    {subtitle}
                  </span>
                )}
              </div>
            )}
          </div>
          {rightSlot ??
            (headerOnly && interactive ? (
              <ChevronRight
                className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            ) : null)}
        </div>
      )}
      {children && <div className="text-sm">{children}</div>}
    </>
  );

  const base = [
    "group rounded-md border border-l-4 p-4 transition-colors",
    t.border,
    interactive ? t.hover : "",
    interactive
      ? "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      : "",
    interactive ? "block w-full" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  if (href) {
    return (
      <Link href={href} className={base}>
        {inner}
      </Link>
    );
  }
  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={`${base} text-left`}>
        {inner}
      </button>
    );
  }
  return <div className={base}>{inner}</div>;
}

/* ------------------------------------------------------------------ */
/* CardSurface — conteneur libre avec bordure colorée                 */
/* ------------------------------------------------------------------ */

export type CardSurfaceProps = {
  tone?: AccentTone;
  /** Si fourni, la surface devient un <Link> cliquable (hover teinté auto). */
  href?: string;
  /** Si fourni, la surface devient un <button> cliquable (hover teinté auto). */
  onClick?: () => void;
  className?: string;
  children: ReactNode;
};

export function CardSurface({
  tone = "slate",
  href,
  onClick,
  className = "",
  children,
}: CardSurfaceProps) {
  const t = TONE_STYLES[tone];
  const interactive = Boolean(href || onClick);
  const base = [
    "rounded-lg border border-l-4",
    t.border,
    interactive
      ? `${t.hover} transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring`
      : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  if (href) {
    return (
      <Link href={href} className={base}>
        {children}
      </Link>
    );
  }
  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={`${base} text-left`}>
        {children}
      </button>
    );
  }
  return <div className={base}>{children}</div>;
} 