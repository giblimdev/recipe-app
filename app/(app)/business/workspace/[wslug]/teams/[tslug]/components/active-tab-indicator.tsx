/*
path :           app/(app)/business/workspace/[wslug]/teams/[tslug]/components/active-tab-indicator.tsx
tag :            ["component", "team", "tabs", "navigation", "client", "suspense"]
projectId:       <UltimateBaseApp>
type:            component
generic:         false

role:            Indicateur d'onglet actif pour TeamTabs. Isole l'appel à
                 usePathname() dans une feuille dédiée afin de pouvoir
                 l'envelopper de <Suspense> et ne pas bloquer le prérendu
                 de la route dynamique [wslug]/[tslug].

flow:            usePathname() + href → comparaison === ou startsWith → <span>
                 décoratif (aria-hidden) rendu sous l'onglet actif.

ecosystem:       Team = [
                   "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/components/team-tabs.tsx",
                   "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/components/active-tab-indicator.tsx",
                 ]
relatedFiles:    ["@/app/(app)/business/workspace/[wslug]/teams/[tslug]/components/team-tabs.tsx"]
imports:         ["next/navigation"]
exports:         ["ActiveTabIndicator"]
useBy:           ["@/app/(app)/business/workspace/[wslug]/teams/[tslug]/components/team-tabs.tsx"]

userStories:     ["*en tant qu'utilisateur je veux voir quel onglet de team est actif sans bloquer le prérendu"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

"use client";

import { usePathname } from "next/navigation";

type ActiveTabIndicatorProps = {
  href: string;
  isRoot?: boolean;
};

export function ActiveTabIndicator({ href, isRoot = false }: ActiveTabIndicatorProps) {
  const pathname = usePathname();
  const isActive = isRoot
    ? pathname === href
    : pathname === href || pathname.startsWith(href + "/");

  if (!isActive) return null;

  return (
    <span
      aria-hidden="true"
      className="absolute inset-x-0 -bottom-px h-0.5 bg-primary"
    />
  );
}