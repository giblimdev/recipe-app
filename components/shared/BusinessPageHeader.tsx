/*
path :           components/shared/BusinessPageHeader.tsx
tag :            ["ui", "shared", "header", "layout", "breadcrumb"]
projectId :      <UltimateBaseApp>
type :           component
generic :        true

role :           En-tête de page métier (sticky). Rend un titre, une description
                 optionnelle, un breadcrumb (via PageBreadcrumb) et un slot
                 d'actions. Compatible Server Component.

flow :           (props) → header sticky avec breadcrumb + titre + actions slot.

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
relatedFiles :   ["@/components/shared/PageBreadcrumb.tsx", "@/components/shared/PageActions.tsx"]
imports :        ["react", "@/components/shared/PageBreadcrumb"]
exports :        ["BusinessPageHeader", "BusinessPageHeaderProps"]
useBy :          ["@/app/business/workspaces/[feature]/page.tsx", "@/app/superadmin/[feature]/page.tsx"]

userStories :    ["*en tant qu'utilisateur je veux un en-tête de page cohérent avec titre et actions"]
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

export type BusinessPageHeaderProps = {
  title: string;
  description?: string;
  breadcrumb?: BreadcrumbItem[];
  actions?: React.ReactNode;
  className?: string;
};

export function BusinessPageHeader({
  title,
  description,
  breadcrumb,
  actions,
  className,
}: BusinessPageHeaderProps) {
  return (
    <header
      className={`sticky top-0 z-10 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80 ${
        className ?? ""
      }`}
    >
      <div className="flex flex-col gap-3 px-4 py-3 sm:px-6 sm:py-4">
        {breadcrumb && breadcrumb.length > 0 && (
          <PageBreadcrumb items={breadcrumb} />
        )}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <h1 className="truncate text-xl font-semibold sm:text-2xl">
              {title}
            </h1>
            {description && (
              <p className="mt-1 text-sm text-muted-foreground">{description}</p>
            )}
          </div>
          {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
        </div>
      </div>
    </header>
  );
}