/*
path :           components/workspace/TeamCard.tsx
tag :            ["team", "component", "card", "ui", "workspace", "slug", "image"]
projectId:       <UltimateBaseApp>
type:            component
generic:         false

role:            Carte d'affichage d'une Team. Palette déterministe (même
                 couleur que sur la page workspace pour une team donnée),
                 barre d'accent gauche, badge statut coloré, description,
                 compteur de membres, ordre d'affichage, actions par défaut
                 (Éditer + Voir →) si le slot `actions` n'est pas fourni.
                 Image (ou placeholder à initiales) à gauche, cliquable
                 vers le détail. Les liens utilisent le SLUG de la team.
flow:            TeamCard(props) → Card colorée → image/placeholder, nom
                 (lien détail par slug), slug, statut, description,
                 compteur, actions.
ecosystem:       Workspace = [ ...voir lib/validations/workspace.ts... ]
relatedFiles:    ["@/components/ui/card", "@/components/ui/badge",
                  "@/components/ui/button"]
imports:         ["react", "next/link", "@/components/ui/card",
                  "@/components/ui/badge", "@/components/ui/button"]
exports:         ["TeamCard", "TeamCardProps"]
useBy:           ["@/app/(app)/business/workspace/[wslug]/teams/page.tsx",
                  "@/app/(app)/business/workspace/[wslug]/teams/trash/page.tsx"]

userStories:     ["*en tant que je veux voir une carte d'équipe",
                  "*en tant que je veux accéder rapidement au détail et à l'édition d'une équipe"]
status:          wip
pathChecked:     ✔true
metaDataChecked: ✔true
scriptChecked:   ✔true
*/
import * as React from "react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export type TeamCardProps = {
  workspaceSlug: string;
  id: string;
  name: string;
  slug: string;
  description: string | null;
  imageUrl: string | null;
  status: string;
  membersCount?: number;
  displayOrder?: number;
  actions?: React.ReactNode;
};

// Palette déterministe — identique à celle de la page workspace.
const TEAM_CARD_STYLES = [
  {
    card: "from-sky-50 to-sky-100/40 border-sky-200 dark:from-sky-950/40 dark:to-sky-900/20 dark:border-sky-800/60",
    accent: "bg-sky-500",
    chip: "bg-sky-500/10 text-sky-700 dark:text-sky-300",
    placeholder: "from-sky-200 to-sky-300 dark:from-sky-800 dark:to-sky-700",
  },
  {
    card: "from-emerald-50 to-emerald-100/40 border-emerald-200 dark:from-emerald-950/40 dark:to-emerald-900/20 dark:border-emerald-800/60",
    accent: "bg-emerald-500",
    chip: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
    placeholder:
      "from-emerald-200 to-emerald-300 dark:from-emerald-800 dark:to-emerald-700",
  },
  {
    card: "from-violet-50 to-violet-100/40 border-violet-200 dark:from-violet-950/40 dark:to-violet-900/20 dark:border-violet-800/60",
    accent: "bg-violet-500",
    chip: "bg-violet-500/10 text-violet-700 dark:text-violet-300",
    placeholder:
      "from-violet-200 to-violet-300 dark:from-violet-800 dark:to-violet-700",
  },
  {
    card: "from-amber-50 to-amber-100/40 border-amber-200 dark:from-amber-950/40 dark:to-amber-900/20 dark:border-amber-800/60",
    accent: "bg-amber-500",
    chip: "bg-amber-500/10 text-amber-700 dark:text-amber-300",
    placeholder:
      "from-amber-200 to-amber-300 dark:from-amber-800 dark:to-amber-700",
  },
  {
    card: "from-rose-50 to-rose-100/40 border-rose-200 dark:from-rose-950/40 dark:to-rose-900/20 dark:border-rose-800/60",
    accent: "bg-rose-500",
    chip: "bg-rose-500/10 text-rose-700 dark:text-rose-300",
    placeholder:
      "from-rose-200 to-rose-300 dark:from-rose-800 dark:to-rose-700",
  },
  {
    card: "from-cyan-50 to-cyan-100/40 border-cyan-200 dark:from-cyan-950/40 dark:to-cyan-900/20 dark:border-cyan-800/60",
    accent: "bg-cyan-500",
    chip: "bg-cyan-500/10 text-cyan-700 dark:text-cyan-300",
    placeholder:
      "from-cyan-200 to-cyan-300 dark:from-cyan-800 dark:to-cyan-700",
  },
  {
    card: "from-fuchsia-50 to-fuchsia-100/40 border-fuchsia-200 dark:from-fuchsia-950/40 dark:to-fuchsia-900/20 dark:border-fuchsia-800/60",
    accent: "bg-fuchsia-500",
    chip: "bg-fuchsia-500/10 text-fuchsia-700 dark:text-fuchsia-300",
    placeholder:
      "from-fuchsia-200 to-fuchsia-300 dark:from-fuchsia-800 dark:to-fuchsia-700",
  },
  {
    card: "from-lime-50 to-lime-100/40 border-lime-200 dark:from-lime-950/40 dark:to-lime-900/20 dark:border-lime-800/60",
    accent: "bg-lime-500",
    chip: "bg-lime-500/10 text-lime-700 dark:text-lime-300",
    placeholder:
      "from-lime-200 to-lime-300 dark:from-lime-800 dark:to-lime-700",
  },
];

function hashString(input: string): number {
  let hash = 0;
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash * 31 + input.charCodeAt(i)) | 0;
  }
  return Math.abs(hash);
}

function teamStyle(name: string, id: string) {
  return TEAM_CARD_STYLES[
    hashString(`${name}:${id}`) % TEAM_CARD_STYLES.length
  ];
}

function statusLabel(status: string): string {
  if (status === "ACTIVE") return "Actif";
  if (status === "INACTIVE") return "Inactif";
  if (status === "ARCHIVED") return "Archivé";
  return status;
}

export function TeamCard({
  workspaceSlug,
  id,
  name,
  slug,
  description,
  imageUrl,
  status,
  membersCount,
  displayOrder,
  actions,
}: TeamCardProps) {
  const style = teamStyle(name, id);
  const detailHref = `/business/workspace/${workspaceSlug}/teams/${slug}`;
  const editHref = `${detailHref}/edit`;

  return (
    <div
      className={`group relative flex h-full flex-col gap-3 overflow-hidden rounded-xl border bg-gradient-to-br p-4 transition-all hover:-translate-y-0.5 hover:shadow-md ${style.card}`}
    >
      <span
        aria-hidden
        className={`absolute inset-y-0 left-0 w-1 ${style.accent}`}
      />

      <div className="flex items-start gap-3">
        {/* Image ou placeholder à initiales, cliquable */}
        <Link
          href={detailHref}
          className="shrink-0"
          aria-label={`Voir ${name}`}
        >
          {imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={imageUrl}
              alt={name}
              className="h-16 w-16 rounded-lg object-cover ring-1 ring-black/5 transition group-hover:ring-2 group-hover:ring-foreground/20"
            />
          ) : (
            <div
              className={`flex h-16 w-16 items-center justify-center rounded-lg bg-gradient-to-br text-xs font-medium text-white/80 transition group-hover:brightness-105 ${style.placeholder}`}
              aria-hidden
            >
              {name.slice(0, 2).toUpperCase()}
            </div>
          )}
        </Link>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h3 className="truncate text-base font-semibold">
                <Link href={detailHref} className="hover:underline">
                  {name}
                </Link>
              </h3>
              <p className="font-mono text-xs text-muted-foreground">
                /{slug}
              </p>
            </div>
            <span
              className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium ${style.chip}`}
            >
              {statusLabel(status)}
            </span>
          </div>

          {description ? (
            <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
              {description}
            </p>
          ) : (
            <p className="mt-1 text-xs italic text-muted-foreground/70">
              Pas de description
            </p>
          )}
        </div>
      </div>

      <div className="mt-auto flex items-center justify-between gap-2 text-xs">
        <span className="text-muted-foreground">
          {membersCount != null
            ? `${membersCount} membre${membersCount > 1 ? "s" : ""}`
            : displayOrder != null
              ? `ordre ${displayOrder}`
              : null}
        </span>

        {actions ?? (
          <div className="flex gap-1.5">
            <Link
              href={editHref}
              className={buttonVariants({ variant: "ghost", size: "sm" })}
            >
              Éditer
            </Link>
            <Link
              href={detailHref}
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              Voir →
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}