/*
path :           components/workspace/WorkspaceCard.tsx
tag :            ["workspace", "component", "card", "ui", "tenant"]
projectId:       <UltimateBaseApp>
type:            component
generic:         false

role:            Carte d'affichage d'un Workspace. Présentation pure.
flow:            WorkspaceCard(props) → Card → nom, slug, description,
                 statut, slot actions, lien vers détail.
ecosystem:       Workspace = [ ...voir lib/validations/workspace.ts... ]
relatedFiles:    ["@/components/ui/card", "@/components/ui/badge"]
imports:         ["react", "next/link", "@/components/ui/card",
                  "@/components/ui/badge"]
exports:         ["WorkspaceCard", "WorkspaceCardProps"]
useBy:           ["@/app/(app)/business/workspace/page.tsx",
                  "@/app/(app)/business/workspace/trash/page.tsx"]

userStories:     ["*en tant que je veux voir une carte de workspace"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge"; // optionnel, si tu l'as

type WorkspaceCardProps = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  status: string;
  actions?: React.ReactNode;
};

export function WorkspaceCard({
  id,
  name,
  slug,
  description,
  status,
  actions,
}: WorkspaceCardProps) {
  return (
    <Card className="flex flex-col">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-base leading-tight">
            <Link
              href={`/business/workspace/${slug}`}
              className="hover:underline"
            >
              {name}
            </Link>
          </CardTitle>
          <Badge variant={status === "ACTIVE" ? "default" : "secondary"}>
            {status}
          </Badge>
        </div>
        <CardDescription className="line-clamp-2 text-sm">
          {description || "Aucune description"}
        </CardDescription>
      </CardHeader>

      <CardContent className="flex-1 pt-0">
        <p className="text-xs text-muted-foreground">/{slug}</p>
      </CardContent>

      <CardFooter className="flex flex-wrap items-center gap-2 pt-0">
        <Link
          href={`/business/workspace/${slug}`}
          className={buttonVariants({ variant: "outline", size: "sm" })}
        >
          Ouvrir
        </Link>
        <Link
          href={`/business/workspace/${slug}/edit`}
          className={buttonVariants({ size: "sm" })}
        >
          Éditer
        </Link>
        {actions}
      </CardFooter>
    </Card>
  );
}
