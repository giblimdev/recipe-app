/*
path :           app/(app)/business/workspace/[wslug]/teams/[tslug]/components/team-tabs.tsx
tag :            ["component", "team", "tabs", "navigation", "client"]
projectId:       <UltimateBaseApp>
type:            component
generic:         false

role:            Barre d'onglets de navigation contextuelle d'une équipe.
                 Reçoit wslug et tslug (slug de workspace et de team courants)
                 et rend des <Link> STATIQUES vers les sous-sections de la team.
                 Remplace l'approche "href templaté dans nav.json" qui faisait
                 échouer le App Router de Next.js sur les Dynamic href.
                 L'onglet actif est calculé via usePathname() avec un match
                 par préfixe pour que les sous-routes (new, [rslug]/edit…)
                 gardent l'onglet parent actif.

flow:            params (wslug, tslug) → basePath → TABS.map → <Link href=…>
                 usePathname() → détection active (=== pour la racine,
                 startsWith(href + "/") pour les sous-routes).

ecosystem:       Team = [
                   "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/layout.tsx",
                   "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/components/team-tabs.tsx",
                 ]
relatedFiles:    ["@/app/(app)/business/workspace/[wslug]/teams/[tslug]/layout.tsx",
                  "@/lib/utils"]
imports:         ["next/link",
                  "next/navigation",
                  "@/lib/utils"]
exports:         ["TeamTabs"]
useBy:           ["@/app/(app)/business/workspace/[wslug]/teams/[tslug]/layout.tsx"]

userStories:     ["*en tant qu'utilisateur je veux accéder aux recettes, ingrédients et membres d'une team depuis n'importe quelle page de cette team",
                  "*en tant qu'utilisateur je veux voir quel onglet de team est actif"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

type TeamTabsProps = {
  wslug: string;
  tslug: string;
};

type TabDef = {
  segment: string;
  label: string;
};

const TABS: readonly TabDef[] = [
  { segment: "", label: "Vue d'ensemble" },
  { segment: "/recipe", label: "Recettes" },
  { segment: "/recipe/ingredients", label: "Ingrédients" },
  { segment: "/team", label: "Membres" },
  { segment: "/settings", label: "Paramètres" },
] as const;

export function TeamTabs({ wslug, tslug }: TeamTabsProps) {
  const pathname = usePathname();
  const basePath = `/business/workspace/${wslug}/teams/${tslug}`;

  return (
    <nav
      className="flex gap-1 overflow-x-auto border-b"
      aria-label="Navigation de l'équipe"
    >
      {TABS.map((tab) => {
        const href = `${basePath}${tab.segment}`;
        const isActive =
          tab.segment === ""
            ? pathname === basePath
            : pathname === href || pathname.startsWith(href + "/");

        return (
          <Link
            key={tab.segment || "overview"}
            href={href}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "whitespace-nowrap border-b-2 px-4 py-2 text-sm font-medium transition-colors",
              isActive
                ? "border-primary text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground",
            )}
          >
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}