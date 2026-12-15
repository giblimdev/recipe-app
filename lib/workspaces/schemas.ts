/*
path :           lib/workspaces/schemas.ts
tag :            ["workspace", "schemas", "zod", "validation"]
projectId :      <UltimateBaseApp>
type :           helper
generic :        false

role :           Schémas Zod pour Workspace. createWorkspaceSchema (nom requis,
                 description optionnelle avec trim + transform vide→undefined),
                 updateWorkspaceSchema (variante partielle pour PATCH).
                 Utilisés par CreateWorkspaceForm (RHF resolver) et par les
                 Server Actions (parse défensif). Compatible Zod v4.

flow :           useForm<z.input<...>> + zodResolver → form.handleSubmit →
                 Server Action → createWorkspaceSchema.parse(input).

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
relatedFiles :   ["@/lib/workspace/types.ts", "@/lib/workspace/service.ts"]
imports :        ["zod"]
exports :        ["workspaceStatusSchema", "createWorkspaceSchema", "updateWorkspaceSchema", "CreateWorkspaceFormValues", "UpdateWorkspaceFormValues"]
useBy :          ["@/actions/workspace/actions.ts", "@/components/workspace/CreateWorkspaceForm.tsx"]

userStories :    ["*en tant que développeur je veux des schémas Zod partagés pour le module Workspace"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

import { z } from "zod";
import { WORKSPACE_STATUSES } from "@/lib/workspaces/types";

export const workspaceStatusSchema = z.enum(WORKSPACE_STATUSES);

export const createWorkspaceSchema = z.object({
  name: z
    .string({ message: "Nom requis" })
    .trim()
    .min(1, "Nom requis")
    .max(120, "Nom trop long (120 caractères max)"),
  description: z
    .string()
    .trim()
    .max(1000, "Description trop longue (1000 caractères max)")
    .optional()
    .transform((v) => (v === "" || v === undefined ? undefined : v)),
});

export const updateWorkspaceSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Nom requis")
    .max(120, "Nom trop long (120 caractères max)")
    .optional(),
  description: z
    .string()
    .trim()
    .max(1000, "Description trop longue (1000 caractères max)")
    .optional()
    .transform((v) => (v === "" ? undefined : v)),
  status: workspaceStatusSchema.optional(),
});

export type CreateWorkspaceFormValues = z.input<typeof createWorkspaceSchema>;
export type UpdateWorkspaceFormValues = z.input<typeof updateWorkspaceSchema>;