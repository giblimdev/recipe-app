/*
path :           app/actions/workspace/bulkImportWorkspaces.ts
tag :            ["workspace", "action", "import", "bulk", "crud", "tenant"]
projectId:       <UltimateBaseApp>
type:            action
generic:         false

role:            Import en masse de Workspaces depuis un JSON compatible
                 avec WORKSPACE_IMPORT_TEMPLATE / serializeWorkspacesToImportJson.
flow:            "use server" → bulkImportWorkspacesSchema →
                 prisma.$transaction(map create) → revalidatePath.
ecosystem:       Workspace = [ ...voir lib/validations/workspace.ts... ]
relatedFiles:    ["@/lib/validations/workspace", "@/lib/db",
                  "@/lib/json-templates/workspace"]
imports:         ["server-only", "@/lib/validations/workspace", "@/lib/db",
                  "next/cache"]
exports:         ["bulkImportWorkspaces"]
useBy:           ["@/components/workspace/WorkspaceImportExport.tsx"]

userStories:     ["*en tant que je veux importer des workspaces en masse"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
"use server";

import "server-only";
import { revalidatePath } from "next/cache";
import { bulkImportWorkspacesSchema } from "@/lib/validations/workspace";
import { prisma } from "@/lib/db";

export type BulkImportWorkspacesResult =
  | { ok: true; count: number }
  | { ok: false; error: string };

export async function bulkImportWorkspaces(
  raw: unknown,
): Promise<BulkImportWorkspacesResult> {
  const parsed = bulkImportWorkspacesSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "JSON invalide",
    };
  }

  try {
    await prisma.$transaction(
      parsed.data.items.map((item) =>
        prisma.workspace.create({ data: item }),
      ),
    );
    revalidatePath("/business/workspace");
    return { ok: true, count: parsed.data.items.length };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Import impossible",
    };
  }
}