/*
path :           components/workspace/TeamCard.tsx
tag :            ["team", "component", "card", "ui", "workspace"]
projectId:       <UltimateBaseApp>
type:            component
generic:         false

role:            Carte d'affichage d'une Team.
flow:            TeamCard(props) → Card → nom, slug, description, statut,
                 slot actions, lien détail.
ecosystem:       Workspace = [ ...voir lib/validations/workspace.ts... ]
relatedFiles:    ["@/components/ui/card", "@/components/ui/badge"]
imports:         ["react", "next/link", "@/components/ui/card",
                  "@/components/ui/badge"]
exports:         ["TeamCard", "TeamCardProps"]
useBy:           ["@/app/(app)/business/workspace/[id]/teams/page.tsx"]

userStories:     ["*en tant que je veux voir une carte d'équipe"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
import * as React from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export type TeamCardProps = {
  workspaceId: string;
  id: string;
  name: string;
  slug: string;
  description: string | null;
  status: string;
  actions?: React.ReactNode;
};

function statusVariant(status: string): "default" | "secondary" | "outline" {
  if (status === "ACTIVE") return "default";
  if (status === "ARCHIVED") return "outline";
  return "secondary";
}

export function TeamCard({
  workspaceId,
  id,
  name,
  slug,
  description,
  status,
  actions,
}: TeamCardProps) {
  return (
    <Card className="flex h-full flex-col border-border/60">
      <CardHeader className="flex flex-row items-start justify-between gap-2">
        <div className="min-w-0">
          <CardTitle className="truncate text-base">
            <Link
              href={`/business/workspace/${workspaceId}/teams/${id}`}
              className="hover:underline"
            >
              {name}
            </Link>
          </CardTitle>
          <p className="mt-1 font-mono text-xs text-muted-foreground">
            /{slug}
          </p>
        </div>
        {actions}
      </CardHeader>
      <CardContent className="flex flex-col gap-2">
        <Badge variant={statusVariant(status)} className="w-fit text-[10px]">
          {status}
        </Badge>
        {description ? (
          <p className="line-clamp-3 text-xs text-muted-foreground">
            {description}
          </p>
        ) : null}
      </CardContent>
    </Card>
  );
}