/*
path :           lib/menu/category-colors.ts
tag :            ["menu", "category", "colors", "palette", "design"]
projectId :      <UltimateBaseApp>
type :           helper
generic :        false

role :           Palette de couleurs par catégorie de menu. 8 tons
                 assignés de manière déterministe (hash de l'id) → stable
                 quand on réordonne (pas de changement de couleur au DnD).
                 Chaque ton fournit un jeu complet de classes Tailwind
                 précompilées (border-l, border, bg tints, text, iconBg…)
                 pour colorer sidebar + pane header + cards de manière
                 cohérente.

                 ⚠️ Les 8 tons sont un sous-ensemble d'`AccentTone` →
                 compatibles CardSurface/AccentCard sans mapping.

flow :           getCategoryTone(id) → CategoryTone → CATEGORY_TONE_STYLES[tone]
                 → classes utilisées dans MenuCategorySidebar, MenuItemCard,
                 MenuDetailView.

ecosystem :      Menu = [...]
relatedFiles :   ["@/components/shared/AccentCard.tsx", "@/lib/menu-category/types.ts"]
imports :        ["@/components/shared/AccentCard"]
exports :        ["CATEGORY_TONES", "CategoryTone", "CategoryToneStyles", "CATEGORY_TONE_STYLES", "getCategoryTone"]
useBy :          ["@/components/menu/MenuCategorySidebar.tsx", "@/components/menu-item/MenuItemCard.tsx", "@/components/menu/MenuDetailView.tsx"]

userStories :    ["*en tant qu'admin je veux que chaque catégorie ait une couleur distincte",
                  "*en tant qu'admin je veux que les cards d'items héritent de la couleur de leur catégorie"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

import type { AccentTone } from "@/components/shared/AccentCard";

export const CATEGORY_TONES = [
  "violet",
  "blue",
  "emerald",
  "amber",
  "rose",
  "cyan",
  "indigo",
  "orange",
] as const;

export type CategoryTone = (typeof CATEGORY_TONES)[number];

export type CategoryToneStyles = {
  /** Border-left 4px coloré (sidebar row, pane header, cards) */
  borderLeft: string;
  /** Border 1px teinté (card complète) */
  cardBorder: string;
  /** Fond de la card (tint léger) */
  cardTint: string;
  /** Dot de couleur (sidebar) */
  dot: string;
  /** Pastille icône (pane header, card header) */
  iconBg: string;
  /** Sidebar — état sélectionné */
  selectedBg: string;
  selectedText: string;
  /** Sidebar — hover (non sélectionné) */
  hoverBg: string;
  /** Count badge sur item sélectionné (white pill) */
  countSelectedText: string;
  /** Pane header */
  paneBg: string;
  paneText: string;
  /** Compatible CardSurface/AccentCard (sous-ensemble) */
  accentTone: AccentTone;
};

export const CATEGORY_TONE_STYLES: Record<CategoryTone, CategoryToneStyles> = {
  violet: {
    borderLeft: "border-l-violet-500",
    cardBorder: "border-violet-200 dark:border-violet-900/60",
    cardTint: "bg-violet-50 dark:bg-violet-950/40",
    dot: "bg-violet-500",
    iconBg:
      "bg-violet-100 text-violet-700 dark:bg-violet-950/60 dark:text-violet-300",
    selectedBg: "bg-violet-100 dark:bg-violet-950/60",
    selectedText: "text-violet-900 dark:text-violet-100",
    hoverBg: "hover:bg-violet-50 dark:hover:bg-violet-950/30",
    countSelectedText: "text-violet-700",
    paneBg: "bg-violet-50 dark:bg-violet-950/30",
    paneText: "text-violet-700 dark:text-violet-300",
    accentTone: "violet",
  },
  blue: {
    borderLeft: "border-l-blue-500",
    cardBorder: "border-blue-200 dark:border-blue-900/60",
    cardTint: "bg-blue-50 dark:bg-blue-950/40",
    dot: "bg-blue-500",
    iconBg: "bg-blue-100 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300",
    selectedBg: "bg-blue-100 dark:bg-blue-950/60",
    selectedText: "text-blue-900 dark:text-blue-100",
    hoverBg: "hover:bg-blue-50 dark:hover:bg-blue-950/30",
    countSelectedText: "text-blue-700",
    paneBg: "bg-blue-50 dark:bg-blue-950/30",
    paneText: "text-blue-700 dark:text-blue-300",
    accentTone: "blue",
  },
  emerald: {
    borderLeft: "border-l-emerald-500",
    cardBorder: "border-emerald-200 dark:border-emerald-900/60",
    cardTint: "bg-emerald-50 dark:bg-emerald-950/40",
    dot: "bg-emerald-500",
    iconBg:
      "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300",
    selectedBg: "bg-emerald-100 dark:bg-emerald-950/60",
    selectedText: "text-emerald-900 dark:text-emerald-100",
    hoverBg: "hover:bg-emerald-50 dark:hover:bg-emerald-950/30",
    countSelectedText: "text-emerald-700",
    paneBg: "bg-emerald-50 dark:bg-emerald-950/30",
    paneText: "text-emerald-700 dark:text-emerald-300",
    accentTone: "emerald",
  },
  amber: {
    borderLeft: "border-l-amber-500",
    cardBorder: "border-amber-200 dark:border-amber-900/60",
    cardTint: "bg-amber-50 dark:bg-amber-950/40",
    dot: "bg-amber-500",
    iconBg: "bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300",
    selectedBg: "bg-amber-100 dark:bg-amber-950/60",
    selectedText: "text-amber-900 dark:text-amber-100",
    hoverBg: "hover:bg-amber-50 dark:hover:bg-amber-950/30",
    countSelectedText: "text-amber-700",
    paneBg: "bg-amber-50 dark:bg-amber-950/30",
    paneText: "text-amber-700 dark:text-amber-300",
    accentTone: "amber",
  },
  rose: {
    borderLeft: "border-l-rose-500",
    cardBorder: "border-rose-200 dark:border-rose-900/60",
    cardTint: "bg-rose-50 dark:bg-rose-950/40",
    dot: "bg-rose-500",
    iconBg: "bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300",
    selectedBg: "bg-rose-100 dark:bg-rose-950/60",
    selectedText: "text-rose-900 dark:text-rose-100",
    hoverBg: "hover:bg-rose-50 dark:hover:bg-rose-950/30",
    countSelectedText: "text-rose-700",
    paneBg: "bg-rose-50 dark:bg-rose-950/30",
    paneText: "text-rose-700 dark:text-rose-300",
    accentTone: "rose",
  },
  cyan: {
    borderLeft: "border-l-cyan-500",
    cardBorder: "border-cyan-200 dark:border-cyan-900/60",
    cardTint: "bg-cyan-50 dark:bg-cyan-950/40",
    dot: "bg-cyan-500",
    iconBg: "bg-cyan-100 text-cyan-700 dark:bg-cyan-950/60 dark:text-cyan-300",
    selectedBg: "bg-cyan-100 dark:bg-cyan-950/60",
    selectedText: "text-cyan-900 dark:text-cyan-100",
    hoverBg: "hover:bg-cyan-50 dark:hover:bg-cyan-950/30",
    countSelectedText: "text-cyan-700",
    paneBg: "bg-cyan-50 dark:bg-cyan-950/30",
    paneText: "text-cyan-700 dark:text-cyan-300",
    accentTone: "cyan",
  },
  indigo: {
    borderLeft: "border-l-indigo-500",
    cardBorder: "border-indigo-200 dark:border-indigo-900/60",
    cardTint: "bg-indigo-50 dark:bg-indigo-950/40",
    dot: "bg-indigo-500",
    iconBg:
      "bg-indigo-100 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300",
    selectedBg: "bg-indigo-100 dark:bg-indigo-950/60",
    selectedText: "text-indigo-900 dark:text-indigo-100",
    hoverBg: "hover:bg-indigo-50 dark:hover:bg-indigo-950/30",
    countSelectedText: "text-indigo-700",
    paneBg: "bg-indigo-50 dark:bg-indigo-950/30",
    paneText: "text-indigo-700 dark:text-indigo-300",
    accentTone: "indigo",
  },
  orange: {
    borderLeft: "border-l-orange-500",
    cardBorder: "border-orange-200 dark:border-orange-900/60",
    cardTint: "bg-orange-50 dark:bg-orange-950/40",
    dot: "bg-orange-500",
    iconBg:
      "bg-orange-100 text-orange-700 dark:bg-orange-950/60 dark:text-orange-300",
    selectedBg: "bg-orange-100 dark:bg-orange-950/60",
    selectedText: "text-orange-900 dark:text-orange-100",
    hoverBg: "hover:bg-orange-50 dark:hover:bg-orange-950/30",
    countSelectedText: "text-orange-700",
    paneBg: "bg-orange-50 dark:bg-orange-950/30",
    paneText: "text-orange-700 dark:text-orange-300",
    accentTone: "orange",
  },
};

function hashCode(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = ((h << 5) - h) + s.charCodeAt(i);
    h |= 0;
  }
  return Math.abs(h);
}

/** Assigne un ton stable à partir de l'id de la catégorie. */
export function getCategoryTone(categoryId: string): CategoryTone {
  return CATEGORY_TONES[hashCode(categoryId) % CATEGORY_TONES.length];
}