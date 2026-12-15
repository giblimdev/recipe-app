/*
path :           lib/menu/service.ts
tag :            ["menu", "service", "transaction", "helper"]
projectId :      <UltimateBaseApp>
type :           helper
generic :        false

role :           Logique métier Menu / MenuSection / MenuItem.

                 ⚠️ Renommage de MenuSection : met à jour TOUS les
                 MenuItems dont Section = ancien nom, dans la même team.
                 Caveat : si 2 menus partagent une section de même nom,
                 leurs items sont impactés (schema limitation).

flow :           appelé uniquement par actions/menu/actions.ts.

userStories :    ["*en tant qu'utilisateur je veux gérer menus, catégories et articles"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

import { Prisma } from "@/lib/generated/prisma/client";
import { ActionError } from "@/lib/errors/action-error";
import type {
  CreateMenuItemInput,
  CreateMenuInput,
  CreateMenuSectionInput,
  MenuItemRow,
  MenuRow,
  MenuSectionRow,
  UpdateMenuItemInput,
  UpdateMenuInput,
  UpdateMenuSectionInput,
} from "@/lib/menu/types";

async function getPrisma() {
  const { prisma } = await import("@/lib/db");
  return prisma;
}

// ---------- MENU ----------

export async function createMenu(
  workspaceId: string,
  teamId: string,
  input: CreateMenuInput,
): Promise<MenuRow> {
  const prisma = await getPrisma();

  const maxOrder = await prisma.menu.aggregate({
    where: { workspaceId, teamId },
    _max: { displayOrder: true },
  });
  const nextOrder = (maxOrder._max.displayOrder ?? -1) + 1;

  const created = await prisma.menu.create({
    data: {
      workspaceId,
      teamId,
      name: input.name,
      description: input.description?.trim() || null,
      status: input.status,
      displayOrder: nextOrder,
    },
    include: { _count: { select: { sections: true } } },
  });

  return {
    id: created.id,
    workspaceId: created.workspaceId,
    teamId: created.teamId,
    displayOrder: created.displayOrder,
    name: created.name,
    description: created.description,
    status: created.status,
    createdAt: created.createdAt,
    updatedAt: created.updatedAt,
    sectionCount: created._count.sections,
  };
}

export async function updateMenu(
  menuId: string,
  workspaceId: string,
  teamId: string,
  input: UpdateMenuInput,
): Promise<MenuRow> {
  const prisma = await getPrisma();

  const existing = await prisma.menu.findUnique({
    where: { id: menuId },
    select: { workspaceId: true, teamId: true },
  });
  if (!existing) throw ActionError.notFound("Menu introuvable.");
  if (existing.workspaceId !== workspaceId || existing.teamId !== teamId) {
    throw ActionError.crossWorkspace(
      "Ce menu n'appartient pas à cette team / ce workspace.",
    );
  }

  const updated = await prisma.menu.update({
    where: { id: menuId },
    data: {
      name: input.name,
      description: input.description?.trim() || null,
      status: input.status,
    },
    include: { _count: { select: { sections: true } } },
  });

  return {
    id: updated.id,
    workspaceId: updated.workspaceId,
    teamId: updated.teamId,
    displayOrder: updated.displayOrder,
    name: updated.name,
    description: updated.description,
    status: updated.status,
    createdAt: updated.createdAt,
    updatedAt: updated.updatedAt,
    sectionCount: updated._count.sections,
  };
}

export async function deleteMenu(
  menuId: string,
  workspaceId: string,
  teamId: string,
): Promise<void> {
  const prisma = await getPrisma();

  const existing = await prisma.menu.findUnique({
    where: { id: menuId },
    include: { _count: { select: { sections: true } } },
  });
  if (!existing) throw ActionError.notFound("Menu introuvable.");
  if (existing.workspaceId !== workspaceId || existing.teamId !== teamId) {
    throw ActionError.crossWorkspace(
      "Ce menu n'appartient pas à cette team / ce workspace.",
    );
  }

  if (existing._count.sections > 0) {
    throw ActionError.conflict(
      `Ce menu contient ${existing._count.sections} catégorie(s). Supprimez-les avant de supprimer le menu.`,
    );
  }

  // Cascade vers les sections via onDelete: Cascade, mais bloqué plus haut
  // donc jamais atteint. Les items ne sont pas liés au menu (Section = string).
  await prisma.menu.delete({ where: { id: menuId } });
}

export async function reorderMenus(
  workspaceId: string,
  teamId: string,
  items: { id: string; displayOrder: number }[],
): Promise<void> {
  const prisma = await getPrisma();

  const ids = items.map((i) => i.id);
  const owned = await prisma.menu.count({
    where: { id: { in: ids }, workspaceId, teamId },
  });
  if (owned !== ids.length) {
    throw ActionError.crossWorkspace(
      "Un ou plusieurs menus n'appartiennent pas à cette team.",
    );
  }

  await prisma.$transaction(
    items.map((item) =>
      prisma.menu.update({
        where: { id: item.id },
        data: { displayOrder: item.displayOrder },
      }),
    ),
  );
}

// ---------- MENU SECTION ----------

export async function createMenuSection(
  menuId: string,
  workspaceId: string,
  teamId: string,
  input: CreateMenuSectionInput,
): Promise<MenuSectionRow> {
  const prisma = await getPrisma();

  const menu = await prisma.menu.findUnique({
    where: { id: menuId },
    select: { workspaceId: true, teamId: true },
  });
  if (!menu) throw ActionError.notFound("Menu introuvable.");
  if (menu.workspaceId !== workspaceId || menu.teamId !== teamId) {
    throw ActionError.crossWorkspace(
      "Ce menu n'appartient pas à cette team / ce workspace.",
    );
  }

  try {
    const maxOrder = await prisma.menuSection.aggregate({
      where: { menuId },
      _max: { displayOrder: true },
    });
    const nextOrder = (maxOrder._max.displayOrder ?? -1) + 1;

    const created = await prisma.menuSection.create({
      data: {
        workspaceId,
        teamId,
        menuId,
        name: input.name,
        description: input.description?.trim() || null,
        status: input.status,
        displayOrder: nextOrder,
      },
    });

    return {
      id: created.id,
      workspaceId: created.workspaceId,
      teamId: created.teamId,
      menuId: created.menuId,
      displayOrder: created.displayOrder,
      name: created.name,
      description: created.description,
      status: created.status,
      createdAt: created.createdAt,
      updatedAt: created.updatedAt,
    };
  } catch (e) {
    if (
      e instanceof Prisma.PrismaClientKnownRequestError &&
      e.code === "P2002"
    ) {
      throw ActionError.conflict(
        "Une catégorie avec ce nom existe déjà dans ce menu.",
      );
    }
    throw e;
  }
}

export async function updateMenuSection(
  sectionId: string,
  workspaceId: string,
  teamId: string,
  input: UpdateMenuSectionInput,
): Promise<MenuSectionRow> {
  const prisma = await getPrisma();

  const existing = await prisma.menuSection.findUnique({
    where: { id: sectionId },
    select: { workspaceId: true, teamId: true, name: true },
  });
  if (!existing) throw ActionError.notFound("Catégorie introuvable.");
  if (existing.workspaceId !== workspaceId || existing.teamId !== teamId) {
    throw ActionError.crossWorkspace(
      "Cette catégorie n'appartient pas à cette team / ce workspace.",
    );
  }

  const oldName = existing.name;
  const newName = input.name;
  const nameChanged = oldName !== newName;

  try {
    if (nameChanged) {
      // Transaction : renomme la section + propage aux items (Section = string).
      const [updated] = await prisma.$transaction([
        prisma.menuSection.update({
          where: { id: sectionId },
          data: {
            name: newName,
            description: input.description?.trim() || null,
            status: input.status,
          },
        }),
        prisma.menuItem.updateMany({
          where: { workspaceId, teamId, Section: oldName },
          data: { Section: newName },
        }),
      ]);

      return {
        id: updated.id,
        workspaceId: updated.workspaceId,
        teamId: updated.teamId,
        menuId: updated.menuId,
        displayOrder: updated.displayOrder,
        name: updated.name,
        description: updated.description,
        status: updated.status,
        createdAt: updated.createdAt,
        updatedAt: updated.updatedAt,
      };
    } else {
      const updated = await prisma.menuSection.update({
        where: { id: sectionId },
        data: {
          description: input.description?.trim() || null,
          status: input.status,
        },
      });

      return {
        id: updated.id,
        workspaceId: updated.workspaceId,
        teamId: updated.teamId,
        menuId: updated.menuId,
        displayOrder: updated.displayOrder,
        name: updated.name,
        description: updated.description,
        status: updated.status,
        createdAt: updated.createdAt,
        updatedAt: updated.updatedAt,
      };
    }
  } catch (e) {
    if (
      e instanceof Prisma.PrismaClientKnownRequestError &&
      e.code === "P2002"
    ) {
      throw ActionError.conflict(
        "Une catégorie avec ce nom existe déjà dans ce menu.",
      );
    }
    throw e;
  }
}

export async function deleteMenuSection(
  sectionId: string,
  workspaceId: string,
  teamId: string,
): Promise<void> {
  const prisma = await getPrisma();

  const existing = await prisma.menuSection.findUnique({
    where: { id: sectionId },
    select: { workspaceId: true, teamId: true, name: true },
  });
  if (!existing) throw ActionError.notFound("Catégorie introuvable.");
  if (existing.workspaceId !== workspaceId || existing.teamId !== teamId) {
    throw ActionError.crossWorkspace(
      "Cette catégorie n'appartient pas à cette team / ce workspace.",
    );
  }

  // Vérifie s'il y a des items rattachés (par Section = section.name).
  const itemCount = await prisma.menuItem.count({
    where: { workspaceId, teamId, Section: existing.name },
  });
  if (itemCount > 0) {
    throw ActionError.conflict(
      `Cette catégorie contient ${itemCount} article(s). Supprimez-les ou déplacez-les avant de supprimer.`,
    );
  }

  await prisma.menuSection.delete({ where: { id: sectionId } });
}

export async function reorderMenuSections(
  menuId: string,
  workspaceId: string,
  teamId: string,
  items: { id: string; displayOrder: number }[],
): Promise<void> {
  const prisma = await getPrisma();

  const menu = await prisma.menu.findUnique({
    where: { id: menuId },
    select: { workspaceId: true, teamId: true },
  });
  if (!menu) throw ActionError.notFound("Menu introuvable.");
  if (menu.workspaceId !== workspaceId || menu.teamId !== teamId) {
    throw ActionError.crossWorkspace(
      "Ce menu n'appartient pas à cette team / ce workspace.",
    );
  }

  const ids = items.map((i) => i.id);
  const owned = await prisma.menuSection.count({
    where: { id: { in: ids }, menuId },
  });
  if (owned !== ids.length) {
    throw ActionError.crossWorkspace(
      "Une ou plusieurs catégories n'appartiennent pas à ce menu.",
    );
  }

  await prisma.$transaction(
    items.map((item) =>
      prisma.menuSection.update({
        where: { id: item.id },
        data: { displayOrder: item.displayOrder },
      }),
    ),
  );
}

// ---------- MENU ITEM ----------

export async function createMenuItem(
  workspaceId: string,
  teamId: string,
  sectionName: string,
  input: CreateMenuItemInput,
): Promise<MenuItemRow> {
  const prisma = await getPrisma();

  // Vérifie que la section existe dans une des menus de la team.
  const section = await prisma.menuSection.findFirst({
    where: { workspaceId, teamId, name: sectionName },
    select: { id: true },
  });
  if (!section) {
    throw ActionError.notFound(
      `La catégorie « ${sectionName} » n'existe pas dans cette team.`,
    );
  }

  const maxOrder = await prisma.menuItem.aggregate({
    where: { workspaceId, teamId, Section: sectionName },
    _max: { displayOrder: true },
  });
  const nextOrder = (maxOrder._max.displayOrder ?? -1) + 1;

  const created = await prisma.menuItem.create({
    data: {
      workspaceId,
      teamId,
      Section: sectionName,
      name: input.name,
      description: input.description?.trim() || null,
      imageUrl: input.imageUrl?.trim() || null,
      recipeId: input.recipeId,
      isVegetarian: input.isVegetarian,
      isVegan: input.isVegan,
      isSpicy: input.isSpicy,
      isGlutenFree: input.isGlutenFree,
      isAvailable: input.isAvailable,
      displayOrder: nextOrder,
    },
  });

  return mapItem(created);
}

export async function updateMenuItem(
  itemId: string,
  workspaceId: string,
  teamId: string,
  input: UpdateMenuItemInput,
): Promise<MenuItemRow> {
  const prisma = await getPrisma();

  const existing = await prisma.menuItem.findUnique({
    where: { id: itemId },
    select: { workspaceId: true, teamId: true },
  });
  if (!existing) throw ActionError.notFound("Article introuvable.");
  if (existing.workspaceId !== workspaceId || existing.teamId !== teamId) {
    throw ActionError.crossWorkspace(
      "Cet article n'appartient pas à cette team / ce workspace.",
    );
  }

  const updated = await prisma.menuItem.update({
    where: { id: itemId },
    data: {
      name: input.name,
      description: input.description?.trim() || null,
      imageUrl: input.imageUrl?.trim() || null,
      recipeId: input.recipeId,
      isVegetarian: input.isVegetarian,
      isVegan: input.isVegan,
      isSpicy: input.isSpicy,
      isGlutenFree: input.isGlutenFree,
      isAvailable: input.isAvailable,
    },
  });

  return mapItem(updated);
}

export async function deleteMenuItem(
  itemId: string,
  workspaceId: string,
  teamId: string,
): Promise<void> {
  const prisma = await getPrisma();

  const existing = await prisma.menuItem.findUnique({
    where: { id: itemId },
    select: { workspaceId: true, teamId: true },
  });
  if (!existing) throw ActionError.notFound("Article introuvable.");
  if (existing.workspaceId !== workspaceId || existing.teamId !== teamId) {
    throw ActionError.crossWorkspace(
      "Cet article n'appartient pas à cette team / ce workspace.",
    );
  }

  await prisma.menuItem.delete({ where: { id: itemId } });
}

export async function reorderMenuItems(
  workspaceId: string,
  teamId: string,
  sectionName: string,
  items: { id: string; displayOrder: number }[],
): Promise<void> {
  const prisma = await getPrisma();

  const ids = items.map((i) => i.id);
  const owned = await prisma.menuItem.count({
    where: {
      id: { in: ids },
      workspaceId,
      teamId,
      Section: sectionName,
    },
  });
  if (owned !== ids.length) {
    throw ActionError.crossWorkspace(
      "Un ou plusieurs articles n'appartiennent pas à cette catégorie.",
    );
  }

  await prisma.$transaction(
    items.map((item) =>
      prisma.menuItem.update({
        where: { id: item.id },
        data: { displayOrder: item.displayOrder },
      }),
    ),
  );
}

function mapItem(r: {
  id: string;
  workspaceId: string;
  teamId: string;
  recipeId: string | null;
  displayOrder: number;
  Section: string;
  name: string;
  description: string | null;
  imageUrl: string | null;
  isVegetarian: boolean;
  isVegan: boolean;
  isSpicy: boolean;
  isGlutenFree: boolean;
  isAvailable: boolean;
  createdAt: Date;
  updatedAt: Date;
}): MenuItemRow {
  return {
    id: r.id,
    workspaceId: r.workspaceId,
    teamId: r.teamId,
    recipeId: r.recipeId,
    displayOrder: r.displayOrder,
    Section: r.Section,
    name: r.name,
    description: r.description,
    imageUrl: r.imageUrl,
    isVegetarian: r.isVegetarian,
    isVegan: r.isVegan,
    isSpicy: r.isSpicy,
    isGlutenFree: r.isGlutenFree,
    isAvailable: r.isAvailable,
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
  };
}