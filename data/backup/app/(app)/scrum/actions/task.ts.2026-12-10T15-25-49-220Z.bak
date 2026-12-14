/*
path :           app/(app)/scrum/actions/task.ts
tag :            ["scrum", "action", "task", "crud", "server",
                  "add", "update", "remove", "reorder", "duplicate"]
projectId:       <UltimateBaseApp>
type:            action
generic:         false

role:            Server Actions CRUD des tâches d'un projet Scrum. Cinq
                 actions : addTask, updateTask, removeTask,
                 duplicateTask, reorderTasks. Une tâche peut être
                 rattachée à une US via usId (DnD tasks→US géré par
                 dnd.ts, pas ici). Valide via Zod, appelle
                 requireScrumOwner, charge l'arbre, mute tasks, réécrit
                 via replaceScrumTree, revalidatePath. L'enum entity de
                 removeEntityInputSchema est "task". duplicateTask
                 clone une tâche existante (même usId, done remis à
                 false, titre suffixé « (copie) » ou « (copie N) »),
                 position en fin de liste.

flow:            addTask({ scrumId, data }) → zod.safeParse → charge
                 tree → nextPosition(tree.tasks) → createTask → push →
                 replaceScrumTree → revalidatePath. updateTask({ scrumId,
                 taskId, patch }) → merge. removeTask({ scrumId, entity:
                 "task", entityId }) → filter + réindexe.
                 duplicateTask({ scrumId, taskId }) → find source →
                 nextCopyTitle → createTask({ title: copy, usId:
                 source.usId, done: false, position: nextPosition })
                 → push → replaceScrumTree. reorderTasks(scrumId,
                 orderedIds) → map position.

ecosystem:       Scrum = [
                   "@/app/(app)/scrum/actions/epic.ts",
                   "@/app/(app)/scrum/actions/feature.ts",
                   "@/app/(app)/scrum/actions/persona.ts",
                   "@/app/(app)/scrum/actions/project.ts",
                   "@/app/(app)/scrum/actions/sprint.ts",
                   "@/app/(app)/scrum/actions/task.ts",
                   "@/app/(app)/scrum/actions/us.ts",
                   "@/app/(app)/scrum/page.tsx",
                   "@/app/(app)/scrum/projects/[projectId]/edit/page.tsx",
                   "@/app/(app)/scrum/projects/[projectId]/epics/page.tsx",
                   "@/app/(app)/scrum/projects/[projectId]/features/page.tsx",
                   "@/app/(app)/scrum/projects/[projectId]/page.tsx",
                   "@/app/(app)/scrum/projects/[projectId]/personas/page.tsx",
                   "@/app/(app)/scrum/projects/[projectId]/project-detail-content.tsx",
                   "@/app/(app)/scrum/projects/[projectId]/sprints/page.tsx",
                   "@/app/(app)/scrum/projects/[projectId]/tasks/page.tsx",
                   "@/app/(app)/scrum/projects/[projectId]/us/page.tsx",
                   "@/app/(app)/scrum/projects/new/page.tsx",
                   "@/app/(app)/scrum/projects/page.tsx",
                   "@/components/scrum/EpicBoard.tsx",
                   "@/components/scrum/FeatureBoard.tsx",
                   "@/components/scrum/JsonEditor.tsx",
                   "@/components/scrum/PersonaBoard.tsx",
                   "@/components/scrum/ProjectForm.tsx",
                   "@/components/scrum/ProjectSummaryCard.tsx",
                   "@/components/scrum/SprintBoard.tsx",
                   "@/components/scrum/TaskBoard.tsx",
                   "@/components/scrum/UserStoryBoard.tsx",
                   "@/lib/scrum/access.ts",
                   "@/lib/scrum/defaults.ts",
                   "@/lib/scrum/json-io.ts",
                   "@/lib/scrum/mutations.ts",
                   "@/lib/scrum/queries.ts",
                   "@/lib/scrum/schema.ts",
                   "@/lib/scrum/types.ts",
                 ]
relatedFiles:    ["@/lib/scrum/schema.ts",
                  "@/lib/scrum/queries.ts",
                  "@/lib/scrum/mutations.ts",
                  "@/lib/scrum/access.ts",
                  "@/lib/scrum/defaults.ts",
                  "@/app/(app)/scrum/actions/project.ts"]
imports:         ["next/cache", "zod", "@/lib/scrum/queries",
                  "@/lib/scrum/mutations", "@/lib/scrum/access",
                  "@/lib/scrum/defaults", "@/lib/scrum/schema",
                  "@/app/(app)/scrum/actions/project"]
exports:         ["addTask", "updateTask", "removeTask",
                  "duplicateTask", "reorderTasks"]
useBy:           ["@/components/scrum/TaskBoard.tsx",
                  "@/app/(app)/scrum/projects/[projectId]/tasks/page.tsx"]

userStories:     ["*en tant qu'utilisateur je veux ajouter une tâche à une US",
                  "*en tant qu'utilisateur je veux cocher une tâche comme faite",
                  "*en tant qu'utilisateur je veux supprimer ou réordonner les tâches",
                  "*en tant qu'utilisateur je veux dupliquer une tâche existante"]
status:          wip
pathChecked:     ✔true
metaDataChecked: ✔true
scriptChecked:   ✘false
*/
"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { loadScrumTree } from "@/lib/scrum/queries";
import { replaceScrumTree } from "@/lib/scrum/mutations";
import { requireScrumOwner } from "@/lib/scrum/access";
import { createTask, nextPosition } from "@/lib/scrum/defaults";
import { removeEntityInputSchema } from "@/lib/scrum/schema";
import type { ActionResult } from "@/app/(app)/scrum/actions/project";
import type { Task } from "@/lib/scrum/types";

const taskDataSchema = z.object({
  title: z.string().min(1).max(255),
  usId: z.string().nullable().optional(),
  done: z.boolean().optional(),
});

function revalidateProject(scrumId: string) {
  revalidatePath("/scrum/projects");
  revalidatePath(`/scrum/projects/${scrumId}`);
  revalidatePath(`/scrum/projects/${scrumId}/tasks`);
}

/**
 * Calcule un titre unique pour une copie de tâche.
 * - base → "Titre (copie)"
 * - si déjà pris → "Titre (copie 2)", "Titre (copie 3)"…
 * - si le titre source finit déjà par "(copie…)", on le retire d'abord.
 */
function nextCopyTitle(baseTitle: string, existing: Task[]): string {
  const base = baseTitle.replace(/ \(copie(?: \d+)?\)$/, "");
  const first = `${base} (copie)`;
  if (!existing.some((t) => t.title === first)) return first;

  let n = 2;
  while (existing.some((t) => t.title === `${base} (copie ${n})`)) {
    n += 1;
  }
  return `${base} (copie ${n})`;
}

export async function addTask(input: unknown): Promise<ActionResult> {
  const parsed = z
    .object({ scrumId: z.string().min(1), data: taskDataSchema })
    .safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Données invalides.",
      issues: parsed.error.issues.map(
        (i) => `${i.path.join(".") || "(racine)"} : ${i.message}`,
      ),
    };
  }
  const { scrumId, data } = parsed.data;
  await requireScrumOwner(scrumId);

  const tree = await loadScrumTree(scrumId);
  if (!tree) return { ok: false, error: "Projet introuvable." };

  const task = createTask({
    title: data.title,
    usId: data.usId,
    done: data.done,
    position: nextPosition(tree.tasks),
  });

  await replaceScrumTree(scrumId, {
    ...tree,
    tasks: [...tree.tasks, task],
  });
  revalidateProject(scrumId);
  return { ok: true };
}

export async function updateTask(input: unknown): Promise<ActionResult> {
  const parsed = z
    .object({
      scrumId: z.string().min(1),
      taskId: z.string().min(1),
      patch: taskDataSchema.partial(),
    })
    .safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Données invalides.",
      issues: parsed.error.issues.map(
        (i) => `${i.path.join(".") || "(racine)"} : ${i.message}`,
      ),
    };
  }
  const { scrumId, taskId, patch } = parsed.data;
  await requireScrumOwner(scrumId);

  const tree = await loadScrumTree(scrumId);
  if (!tree) return { ok: false, error: "Projet introuvable." };

  const found = tree.tasks.some((t) => t.id === taskId);
  if (!found) return { ok: false, error: "Tâche introuvable." };

  await replaceScrumTree(scrumId, {
    ...tree,
    tasks: tree.tasks.map((t) =>
      t.id === taskId ? { ...t, ...patch } : t,
    ),
  });
  revalidateProject(scrumId);
  return { ok: true };
}

export async function removeTask(input: unknown): Promise<ActionResult> {
  const parsed = removeEntityInputSchema.safeParse(input);
  if (!parsed.success || parsed.data.entity !== "task") {
    return { ok: false, error: "Données invalides." };
  }
  const { scrumId, entityId } = parsed.data;
  await requireScrumOwner(scrumId);

  const tree = await loadScrumTree(scrumId);
  if (!tree) return { ok: false, error: "Projet introuvable." };

  const next = tree.tasks
    .filter((t) => t.id !== entityId)
    .map((t, idx) => ({ ...t, position: idx }));

  await replaceScrumTree(scrumId, { ...tree, tasks: next });
  revalidateProject(scrumId);
  return { ok: true };
}

export async function duplicateTask(input: unknown): Promise<ActionResult> {
  const parsed = z
    .object({
      scrumId: z.string().min(1),
      taskId: z.string().min(1),
    })
    .safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Données invalides.",
      issues: parsed.error.issues.map(
        (i) => `${i.path.join(".") || "(racine)"} : ${i.message}`,
      ),
    };
  }
  const { scrumId, taskId } = parsed.data;
  await requireScrumOwner(scrumId);

  const tree = await loadScrumTree(scrumId);
  if (!tree) return { ok: false, error: "Projet introuvable." };

  const source = tree.tasks.find((t) => t.id === taskId);
  if (!source) return { ok: false, error: "Tâche introuvable." };

  const copy = createTask({
    title: nextCopyTitle(source.title, tree.tasks),
    usId: source.usId,
    done: false,
    position: nextPosition(tree.tasks),
  });

  await replaceScrumTree(scrumId, {
    ...tree,
    tasks: [...tree.tasks, copy],
  });
  revalidateProject(scrumId);
  return { ok: true };
}

export async function reorderTasks(
  scrumId: string,
  orderedIds: string[],
): Promise<ActionResult> {
  if (!scrumId) return { ok: false, error: "Identifiant de projet manquant." };
  await requireScrumOwner(scrumId);

  const tree = await loadScrumTree(scrumId);
  if (!tree) return { ok: false, error: "Projet introuvable." };

  const orderMap = new Map(orderedIds.map((id, idx) => [id, idx]));
  const next = tree.tasks
    .map((t) => ({ ...t, position: orderMap.get(t.id) ?? t.position }))
    .sort((a, b) => a.position - b.position);

  await replaceScrumTree(scrumId, { ...tree, tasks: next });
  revalidateProject(scrumId);
  return { ok: true };
}