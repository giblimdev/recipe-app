/*
path :           lib/workspaces/types.ts
tag :            ["workspace", "types", "core", "multi-tenant"]
projectId :      <UltimateBaseApp>
type :           helper
generic :        false

role :           Types du domaine Workspace. Source unique pour WorkspaceStatus,
                 WorkspaceRole, WorkspaceSummary (projection UI prête à afficher,
                 avec rôle courant + counts), CreateWorkspaceInput et
                 UpdateWorkspaceInput. Aligné sur le schéma Prisma (Workspace +
                 Membership), sans dépendance aux types Prisma générés pour
                 rester utilisable en Client Components.

flow :           types consommés par lib/workspace/{schemas,queries,service}.ts,
                 actions/workspace/actions.ts et les composants components/workspace/*.

ecosystem :      Workspace = [
                   "@/actions/workspace/actions.ts",
                   "@/app/business/workspace/[workspaceId]/page.tsx",
                   "@/app/business/workspace/new/page.tsx",
                   "@/app/business/workspace/page.tsx",
                   "@/components/workspace/CreateWorkspaceForm.tsx",
                   "@/components/workspace/WorkspaceCard.tsx",
                   "@/components/workspace/WorkspaceDetailView.tsx",
                   "@/components/workspace/WorkspacesView.tsx",
                   "@/lib/workspace/queries.ts",
                   "@/lib/workspace/schemas.ts",
                   "@/lib/workspace/service.ts",
                   "@/lib/workspace/types.ts",
                 ]
relatedFiles :   ["@/lib/workspace/schemas.ts", "@/lib/workspace/service.ts", "@/lib/workspace/queries.ts"]
imports :        []
exports :        ["WORKSPACE_STATUSES", "WorkspaceStatus", "WORKSPACE_ROLES", "WorkspaceRole", "WorkspaceSummary", "CreateWorkspaceInput", "UpdateWorkspaceInput"]
useBy :          ["@/lib/workspace/schemas.ts", "@/lib/workspace/queries.ts", "@/lib/workspace/service.ts", "@/components/workspace/WorkspacesView.tsx", "@/components/workspace/WorkspaceCard.tsx", "@/components/workspace/WorkspaceDetailView.tsx"]

userStories :    ["*en tant que développeur je veux des types Workspace stables et partagés"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

export const WORKSPACE_STATUSES = ["ACTIVE", "ARCHIVED"] as const;
export type WorkspaceStatus = (typeof WORKSPACE_STATUSES)[number];

export const WORKSPACE_ROLES = ["OWNER", "ADMIN", "MEMBER", "GUEST"] as const;
export type WorkspaceRole = (typeof WORKSPACE_ROLES)[number];

export type WorkspaceSummary = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  status: WorkspaceStatus;
  createdAt: Date;
  updatedAt: Date;
  role: WorkspaceRole;
  counts: {
    ingredients: number;
    recipes: number;
    teams: number;
  };
};

export type CreateWorkspaceInput = {
  name: string;
  description?: string;
};

export type UpdateWorkspaceInput = {
  name?: string;
  description?: string;
  status?: WorkspaceStatus;
};