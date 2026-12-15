/*
path :           actions/menu/actions.ts
tag :            ["menu", "actions", "server-action"]
projectId :      <UltimateBaseApp>
type :           action
generic :        false

role :           12 Server Actions pour Menu / MenuSection / MenuItem.

userStories :    ["*en tant qu'utilisateur je veux CRUD menus, catégories et articles"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use server";

import { revalidatePath } from "next/cache";
import { toActionResult } from "@/lib/errors/to-action-result";
import { ActionError } from "@/lib/errors/action-error";
import { getSession } from "@/lib/auth/session";
import {
  createMenu,
  updateMenu,
  deleteMenu,
  reorderMenus,
  createMenuSection,
  updateMenuSection,
  deleteMenuSection,
  reorderMenuSections,
  createMenuItem,
  updateMenuItem,
  deleteMenuItem,
  reorderMenuItems,
} from "@/lib/menu/service";
import {
  createMenuSchema,
  createMenuSectionSchema,
  createMenuItemSchema,
  reorderMenusSchema,
  reorderMenuSectionsSchema,
  reorderMenuItemsSchema,
} from "@/lib/menu/schemas";
import type { ActionResult } from "@/lib/types/action-result";
import type {
  MenuItemRow,
  MenuRow,
  MenuSectionRow,
} from "@/lib/menu/types";

const listPath = (workspaceId: string, teamId: string) =>
  `/business/workspaces/${workspaceId}/teams/${teamId}/menus`;
const detailPath = (workspaceId: string, teamId: string, menuId: string) =>
  `${listPath(workspaceId, teamId)}/${menuId}`;

// ---------- MENU ----------

export async function createMenuAction(
  workspaceId: string,
  teamId: string,
  input: unknown,
): Promise<ActionResult<MenuRow>> {
  return toActionResult(async () => {
    const session = await getSession();
    if (!session) throw ActionError.unauthorized();

    const parsed = createMenuSchema.safeParse(input);
    if (!parsed.success) {
      throw ActionError.invalidData(
        "Données invalides.",
        parsed.error.flatten().fieldErrors,
      );
    }

    const created = await createMenu(workspaceId, teamId, parsed.data);
    revalidatePath(listPath(workspaceId, teamId));
    return created;
  });
}

export async function updateMenuAction(
  menuId: string,
  workspaceId: string,
  teamId: string,
  input: unknown,
): Promise<ActionResult<MenuRow>> {
  return toActionResult(async () => {
    const session = await getSession();
    if (!session) throw ActionError.unauthorized();

    const parsed = createMenuSchema.safeParse(input);
    if (!parsed.success) {
      throw ActionError.invalidData(
        "Données invalides.",
        parsed.error.flatten().fieldErrors,
      );
    }

    const updated = await updateMenu(menuId, workspaceId, teamId, parsed.data);
    revalidatePath(listPath(workspaceId, teamId));
    revalidatePath(detailPath(workspaceId, teamId, menuId));
    return updated;
  });
}

export async function deleteMenuAction(
  menuId: string,
  workspaceId: string,
  teamId: string,
): Promise<ActionResult<void>> {
  return toActionResult(async () => {
    const session = await getSession();
    if (!session) throw ActionError.unauthorized();

    await deleteMenu(menuId, workspaceId, teamId);
    revalidatePath(listPath(workspaceId, teamId));
  });
}

export async function reorderMenusAction(
  workspaceId: string,
  teamId: string,
  items: { id: string; displayOrder: number }[],
): Promise<ActionResult<void>> {
  return toActionResult(async () => {
    const session = await getSession();
    if (!session) throw ActionError.unauthorized();

    const parsed = reorderMenusSchema.safeParse(items);
    if (!parsed.success) throw ActionError.invalidData("Ordre invalide.");

    await reorderMenus(workspaceId, teamId, parsed.data);
    revalidatePath(listPath(workspaceId, teamId));
  });
}

// ---------- MENU SECTION ----------

export async function createMenuSectionAction(
  menuId: string,
  workspaceId: string,
  teamId: string,
  input: unknown,
): Promise<ActionResult<MenuSectionRow>> {
  return toActionResult(async () => {
    const session = await getSession();
    if (!session) throw ActionError.unauthorized();

    const parsed = createMenuSectionSchema.safeParse(input);
    if (!parsed.success) {
      throw ActionError.invalidData(
        "Données invalides.",
        parsed.error.flatten().fieldErrors,
      );
    }

    const created = await createMenuSection(
      menuId,
      workspaceId,
      teamId,
      parsed.data,
    );
    revalidatePath(detailPath(workspaceId, teamId, menuId));
    return created;
  });
}

export async function updateMenuSectionAction(
  sectionId: string,
  menuId: string,
  workspaceId: string,
  teamId: string,
  input: unknown,
): Promise<ActionResult<MenuSectionRow>> {
  return toActionResult(async () => {
    const session = await getSession();
    if (!session) throw ActionError.unauthorized();

    const parsed = createMenuSectionSchema.safeParse(input);
    if (!parsed.success) {
      throw ActionError.invalidData(
        "Données invalides.",
        parsed.error.flatten().fieldErrors,
      );
    }

    const updated = await updateMenuSection(
      sectionId,
      workspaceId,
      teamId,
      parsed.data,
    );
    revalidatePath(detailPath(workspaceId, teamId, menuId));
    return updated;
  });
}

export async function deleteMenuSectionAction(
  sectionId: string,
  menuId: string,
  workspaceId: string,
  teamId: string,
): Promise<ActionResult<void>> {
  return toActionResult(async () => {
    const session = await getSession();
    if (!session) throw ActionError.unauthorized();

    await deleteMenuSection(sectionId, workspaceId, teamId);
    revalidatePath(detailPath(workspaceId, teamId, menuId));
  });
}

export async function reorderMenuSectionsAction(
  menuId: string,
  workspaceId: string,
  teamId: string,
  items: { id: string; displayOrder: number }[],
): Promise<ActionResult<void>> {
  return toActionResult(async () => {
    const session = await getSession();
    if (!session) throw ActionError.unauthorized();

    const parsed = reorderMenuSectionsSchema.safeParse(items);
    if (!parsed.success) throw ActionError.invalidData("Ordre invalide.");

    await reorderMenuSections(menuId, workspaceId, teamId, parsed.data);
    revalidatePath(detailPath(workspaceId, teamId, menuId));
  });
}

// ---------- MENU ITEM ----------

export async function createMenuItemAction(
  workspaceId: string,
  teamId: string,
  menuId: string,
  sectionName: string,
  input: unknown,
): Promise<ActionResult<MenuItemRow>> {
  return toActionResult(async () => {
    const session = await getSession();
    if (!session) throw ActionError.unauthorized();

    const parsed = createMenuItemSchema.safeParse(input);
    if (!parsed.success) {
      throw ActionError.invalidData(
        "Données invalides.",
        parsed.error.flatten().fieldErrors,
      );
    }

    const created = await createMenuItem(
      workspaceId,
      teamId,
      sectionName,
      parsed.data,
    );
    revalidatePath(detailPath(workspaceId, teamId, menuId));
    return created;
  });
}

export async function updateMenuItemAction(
  itemId: string,
  menuId: string,
  workspaceId: string,
  teamId: string,
  input: unknown,
): Promise<ActionResult<MenuItemRow>> {
  return toActionResult(async () => {
    const session = await getSession();
    if (!session) throw ActionError.unauthorized();

    const parsed = createMenuItemSchema.safeParse(input);
    if (!parsed.success) {
      throw ActionError.invalidData(
        "Données invalides.",
        parsed.error.flatten().fieldErrors,
      );
    }

    const updated = await updateMenuItem(
      itemId,
      workspaceId,
      teamId,
      parsed.data,
    );
    revalidatePath(detailPath(workspaceId, teamId, menuId));
    return updated;
  });
}

export async function deleteMenuItemAction(
  itemId: string,
  menuId: string,
  workspaceId: string,
  teamId: string,
): Promise<ActionResult<void>> {
  return toActionResult(async () => {
    const session = await getSession();
    if (!session) throw ActionError.unauthorized();

    await deleteMenuItem(itemId, workspaceId, teamId);
    revalidatePath(detailPath(workspaceId, teamId, menuId));
  });
}

export async function reorderMenuItemsAction(
  workspaceId: string,
  teamId: string,
  menuId: string,
  sectionName: string,
  items: { id: string; displayOrder: number }[],
): Promise<ActionResult<void>> {
  return toActionResult(async () => {
    const session = await getSession();
    if (!session) throw ActionError.unauthorized();

    const parsed = reorderMenuItemsSchema.safeParse(items);
    if (!parsed.success) throw ActionError.invalidData("Ordre invalide.");

    await reorderMenuItems(workspaceId, teamId, sectionName, parsed.data);
    revalidatePath(detailPath(workspaceId, teamId, menuId));
  });
}