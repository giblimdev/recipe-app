/*
path :           lib/scrum/item-colors.ts
tag :            ["scrum", "colors", "palette", "helper", "generic"]
projectId:       <UltimateBaseApp>
type:            helper
generic:         true

role:            Palette cyclique de couleurs par item Scrum. Utilisée
                 pour donner une couleur différente à chaque carte d'une
                 liste (epics, features, personas…) sans avoir à stocker
                 la couleur en DB. La couleur est dérivée de l'index de
                 l'item dans la liste triée par position (ou de son id en
                 fallback). Retourne un objet de classes Tailwind prêtes à
                 l'emploi (bar, ring, bg, text, hover). Aucune dépendance
                 React ni Prisma : importable côté serveur ET client.

flow:            ITEM_PALETTE = [blue, violet, amber, emerald, cyan, rose,
                 orange, zinc] (8 couleurs).
                 itemColorClasses(index) → ITEM_PALETTE[index % length].
                 itemColorById(id) → hash(id) % length → ITEM_PALETTE.

ecosystem:       Scrum = [
                   "@/lib/scrum/item-colors.ts",
                   "@/lib/scrum/types.ts",
                 ]
relatedFiles:    ["@/components/scrum/items/EpicItem.tsx",
                  "@/components/scrum/EpicBoard.tsx"]
imports:         []
exports:         ["ITEM_PALETTE", "itemColorClasses", "itemColorById"]
useBy:           ["@/components/scrum/EpicBoard.tsx",
                  "@/components/scrum/items/EpicItem.tsx"]

userStories:     ["*en tant qu'utilisateur je veux distinguer visuellement chaque epic par sa couleur"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

export type ItemColor = {
  bar: string;
  ring: string;
  bg: string;
  text: string;
  hover: string;
};

export const ITEM_PALETTE: ItemColor[] = [
  {
    bar: "bg-blue-500",
    ring: "border-blue-500/30",
    bg: "bg-blue-500/10",
    text: "text-blue-700 dark:text-blue-300",
    hover: "hover:border-blue-500/50 hover:bg-blue-500/[0.04]",
  },
  {
    bar: "bg-violet-500",
    ring: "border-violet-500/30",
    bg: "bg-violet-500/10",
    text: "text-violet-700 dark:text-violet-300",
    hover: "hover:border-violet-500/50 hover:bg-violet-500/[0.04]",
  },
  {
    bar: "bg-amber-500",
    ring: "border-amber-500/30",
    bg: "bg-amber-500/10",
    text: "text-amber-700 dark:text-amber-300",
    hover: "hover:border-amber-500/50 hover:bg-amber-500/[0.04]",
  },
  {
    bar: "bg-emerald-500",
    ring: "border-emerald-500/30",
    bg: "bg-emerald-500/10",
    text: "text-emerald-700 dark:text-emerald-300",
    hover: "hover:border-emerald-500/50 hover:bg-emerald-500/[0.04]",
  },
  {
    bar: "bg-cyan-500",
    ring: "border-cyan-500/30",
    bg: "bg-cyan-500/10",
    text: "text-cyan-700 dark:text-cyan-300",
    hover: "hover:border-cyan-500/50 hover:bg-cyan-500/[0.04]",
  },
  {
    bar: "bg-rose-500",
    ring: "border-rose-500/30",
    bg: "bg-rose-500/10",
    text: "text-rose-700 dark:text-rose-300",
    hover: "hover:border-rose-500/50 hover:bg-rose-500/[0.04]",
  },
  {
    bar: "bg-orange-500",
    ring: "border-orange-500/30",
    bg: "bg-orange-500/10",
    text: "text-orange-700 dark:text-orange-300",
    hover: "hover:border-orange-500/50 hover:bg-orange-500/[0.04]",
  },
  {
    bar: "bg-zinc-500",
    ring: "border-zinc-500/30",
    bg: "bg-zinc-500/10",
    text: "text-zinc-700 dark:text-zinc-300",
    hover: "hover:border-zinc-500/50 hover:bg-zinc-500/[0.04]",
  },
];

export function itemColorClasses(index: number): ItemColor {
  if (!Number.isFinite(index) || index < 0) return ITEM_PALETTE[0];
  return ITEM_PALETTE[index % ITEM_PALETTE.length];
}

export function itemColorById(id: string): ItemColor {
  if (!id) return ITEM_PALETTE[0];
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = (hash * 31 + id.charCodeAt(i)) | 0;
  }
  const idx = Math.abs(hash) % ITEM_PALETTE.length;
  return ITEM_PALETTE[idx];
}