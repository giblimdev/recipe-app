/*
path :           components/shared/PageBreadcrumb.tsx
tag :            ["ui", "shared", "breadcrumb", "navigation", "a11y"]
projectId :      <UltimateBaseApp>
type :           component
generic :        true

role :           Fil d'Ariane contextuel accessible (nav + ol). Masqué sous sm:
                 pour éviter la pollution mobile. Tronque les labels longs.
                 Le dernier élément n'est jamais un lien.

flow :           items[] → rendu <nav><ol><li>… avec ChevronRight entre items.

ecosystem :      SharedUI = [ ... tableau complet ]
relatedFiles :   ["@/components/shared/BusinessPageHeader.tsx"]
imports :        ["next/link", "lucide-react"]
exports :        ["PageBreadcrumb", "BreadcrumbItem", "PageBreadcrumbProps"]
useBy :          ["@/components/shared/BusinessPageHeader.tsx"]

userStories :    ["*en tant qu'utilisateur je veux voir où je suis dans l'application"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

import Link from "next/link";
import { ChevronRight } from "lucide-react";

export type BreadcrumbItem = {
  label: string;
  href?: string;
};

export type PageBreadcrumbProps = {
  items: BreadcrumbItem[];
  className?: string;
};

export function PageBreadcrumb({ items, className }: PageBreadcrumbProps) {
  if (items.length === 0) return null;

  return (
    <nav
      aria-label="Fil d'Ariane"
      className={`hidden sm:block ${className ?? ""}`}
    >
      <ol className="flex items-center gap-1 overflow-hidden text-xs text-muted-foreground">
        {items.map((item, i) => {
          const last = i === items.length - 1;
          return (
            <li key={`${item.label}-${i}`} className="flex min-w-0 items-center gap-1">
              {item.href && !last ? (
                <Link
                  href={item.href}
                  className="truncate hover:text-foreground"
                >
                  {item.label}
                </Link>
              ) : (
                <span
                  className={`truncate ${last ? "font-medium text-foreground" : ""}`}
                >
                  {item.label}
                </span>
              )}
              {!last && (
                <ChevronRight className="h-3 w-3 shrink-0" aria-hidden="true" />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}