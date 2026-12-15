/*
path :           components/menu/MenuCategories.tsx
tag :            ["menu", "categories", "client", "dnd"]
projectId :      <UltimateBaseApp>
type :           component
generic :        false

role :           Sections (catégories commerciales) du menu. Rend :
                 - DnD sur les sections (SortableList) ;
                 - Pour chaque section : header (nom, description, status badge,
                   edit/delete) + <MenuItems items={itemsBySection} /> ;
                 - Modale de création/édition de section ;
                 - Dialog de confirmation de suppression.

                 ⚠️ DnD sur les sections ET sur les items intra-section,
                 mais pas entre sections (l'ordre des items est scopé à leur
                 Section par le schéma).

                 Les items sont groupés par Section === section.name.

userStories :    ["*en tant qu'utilisateur je veux gérer les catégories de mon menu",
                  "*en tant qu'utilisateur je veux réordonner les catégories"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { FormField } from "@/components/shared/FormField";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { SortableList } from "@/components/dnd/SortableList";
import { DragHandle } from "@/components/dnd/DragHandle";
import { MenuItems } from "@/components/menu/MenuItems";
import {
  createMenuSectionSchema,
  type CreateMenuSectionFormValues,
} from "@/lib/menu/schemas";
import {
  createMenuSectionAction,
  updateMenuSectionAction,
  deleteMenuSectionAction,
  reorderMenuSectionsAction,
} from "@/actions/menu/actions";
import type {
  MenuItemRow,
  MenuSectionRow,
  RecipeRef,
} from "@/lib/menu/types";

export type MenuCategoriesProps = {
  workspaceId: string;
  teamId: string;
  menuId: string;
  sections: MenuSectionRow[];
  items: MenuItemRow[];
  recipes: RecipeRef[];
};

const STATUS_LABEL: Record<string, string> = {
  ACTIVE: "Actif",
  DRAFT: "Brouillon",
  ARCHIVED: "Archivé",
};

export function MenuCategories({
  workspaceId,
  teamId,
  menuId,
  sections,
  items,
  recipes,
}: MenuCategoriesProps) {
  const [formOpen, setFormOpen] = useState(false);
  const [formMode, setFormMode] = useState<"create" | "edit">("create");
  const [editSection, setEditSection] = useState<MenuSectionRow | undefined>(
    undefined,
  );

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<MenuSectionRow | undefined>(
    undefined,
  );
  const [deleting, setDeleting] = useState(false);

  const openCreate = () => {
    setFormMode("create");
    setEditSection(undefined);
    setFormOpen(true);
  };
  const openEdit = (s: MenuSectionRow) => {
    setFormMode("edit");
    setEditSection(s);
    setFormOpen(true);
  };
  const openDelete = (s: MenuSectionRow) => {
    setDeleteTarget(s);
    setDeleteOpen(true);
  };

  const handleReorder = async (next: MenuSectionRow[]) => {
    const payload = next.map((s, index) => ({
      id: s.id,
      displayOrder: index,
    }));
    const result = await reorderMenuSectionsAction(
      menuId,
      workspaceId,
      teamId,
      payload,
    );
    if (!result.success) toast.error(result.error.message);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    const result = await deleteMenuSectionAction(
      deleteTarget.id,
      menuId,
      workspaceId,
      teamId,
    );
    setDeleting(false);
    if (!result.success) {
      toast.error(result.error.message);
      return;
    }
    toast.success(`Catégorie « ${deleteTarget.name} » supprimée.`);
    setDeleteOpen(false);
    setDeleteTarget(undefined);
  };

  if (sections.length === 0) {
    return (
      <div className="flex flex-col gap-4">
        <div className="rounded-lg border border-dashed p-8 text-center">
          <p className="mb-2 text-sm text-muted-foreground">
            Ajoutez une catégorie commerciale pour commencer.
          </p>
          <Button onClick={openCreate} className="h-11">
            <Plus className="mr-2 h-4 w-4" />
            Ajouter une catégorie
          </Button>
        </div>

        <MenuSectionFormDialog
          open={formOpen}
          onOpenChange={setFormOpen}
          mode={formMode}
          workspaceId={workspaceId}
          teamId={teamId}
          menuId={menuId}
          section={editSection}
          onSuccess={() => setFormOpen(false)}
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-medium uppercase text-muted-foreground">
          Catégories commerciales ({sections.length})
        </h2>
        <Button
          type="button"
          variant="outline"
          onClick={openCreate}
          className="h-10"
        >
          <Plus className="mr-2 h-4 w-4" />
          Catégorie
        </Button>
      </div>

      <SortableList
        items={sections}
        onReorder={(activeId, overId) => {
          const oldIdx = sections.findIndex((c) => c.id === activeId);
          const newIdx = sections.findIndex((c) => c.id === overId);
          if (oldIdx === -1 || newIdx === -1 || oldIdx === newIdx) return;
          const next = [...sections];
          const [moved] = next.splice(oldIdx, 1);
          next.splice(newIdx, 0, moved);
          return handleReorder(next);
        }}
        renderItem={(section: MenuSectionRow) => {
          const sectionItems = items.filter((i) => i.Section === section.name);
          return (
            <div className="rounded-lg border p-3">
              <div className="mb-2 flex items-start gap-2">
                <DragHandle ariaLabel={`Réordonner ${section.name}`} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="truncate font-medium">
                      {section.name}
                    </span>
                    <Badge
                      variant={
                        section.status === "ACTIVE" ? "default" : "secondary"
                      }
                      className="shrink-0 text-xs"
                    >
                      {STATUS_LABEL[section.status] ?? section.status}
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      ({sectionItems.length} article
                      {sectionItems.length > 1 ? "s" : ""})
                    </span>
                  </div>
                  {section.description && (
                    <p className="mt-1 text-xs text-muted-foreground">
                      {section.description}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-11 w-11"
                    onClick={() => openEdit(section)}
                    aria-label={`Modifier ${section.name}`}
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-11 w-11 text-destructive"
                    onClick={() => openDelete(section)}
                    aria-label={`Supprimer ${section.name}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <MenuItems
                workspaceId={workspaceId}
                teamId={teamId}
                menuId={menuId}
                sectionName={section.name}
                items={sectionItems}
                recipes={recipes}
              />
            </div>
          );
        }}
      />

      <MenuSectionFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        mode={formMode}
        workspaceId={workspaceId}
        teamId={teamId}
        menuId={menuId}
        section={editSection}
        onSuccess={() => setFormOpen(false)}
      />

      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Supprimer « {deleteTarget?.name} » ?</DialogTitle>
            <DialogDescription>
              Cette action est irréversible. Si des articles existent dans
              cette catégorie, la suppression sera bloquée.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeleteOpen(false)}
              disabled={deleting}
              className="h-11"
            >
              Annuler
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={confirmDelete}
              disabled={deleting}
              aria-busy={deleting}
              className="h-11"
            >
              {deleting ? "Suppression…" : "Supprimer"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ---------- Section form dialog (inline) ----------

function MenuSectionFormDialog({
  open,
  onOpenChange,
  mode,
  workspaceId,
  teamId,
  menuId,
  section,
  onSuccess,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: "create" | "edit";
  workspaceId: string;
  teamId: string;
  menuId: string;
  section?: MenuSectionRow;
  onSuccess: () => void;
}) {
  const isEdit = mode === "edit" && section !== undefined;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-2xl">
        <MenuSectionFormInner
          key={section?.id ?? "new"}
          isEdit={isEdit}
          workspaceId={workspaceId}
          teamId={teamId}
          menuId={menuId}
          section={section}
          onOpenChange={onOpenChange}
          onSuccess={onSuccess}
        />
      </DialogContent>
    </Dialog>
  );
}

function MenuSectionFormInner({
  isEdit,
  workspaceId,
  teamId,
  menuId,
  section,
  onOpenChange,
  onSuccess,
}: {
  isEdit: boolean;
  workspaceId: string;
  teamId: string;
  menuId: string;
  section?: MenuSectionRow;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}) {
  const [submitting, setSubmitting] = useState(false);

  const form = useForm<CreateMenuSectionFormValues>({
    resolver: zodResolver(createMenuSectionSchema),
    mode: "onChange",
    defaultValues: {
      name: section?.name ?? "",
      description: section?.description ?? "",
      status:
        (section?.status as CreateMenuSectionFormValues["status"]) ?? "ACTIVE",
    },
  });

  const onSubmit = form.handleSubmit(async (values) => {
    setSubmitting(true);

    const payload = {
      name: values.name,
      description: values.description || undefined,
      status: values.status,
    };

    const result =
      isEdit && section
        ? await updateMenuSectionAction(
            section.id,
            menuId,
            workspaceId,
            teamId,
            payload,
          )
        : await createMenuSectionAction(menuId, workspaceId, teamId, payload);

    setSubmitting(false);

    if (!result.success) {
      if (result.error.fieldErrors) {
        for (const [field, errors] of Object.entries(
          result.error.fieldErrors,
        )) {
          form.setError(field as keyof CreateMenuSectionFormValues, {
            message: errors[0],
          });
        }
      }
      toast.error(result.error.message);
      return;
    }

    toast.success(
      isEdit
        ? `Catégorie « ${values.name} » mise à jour.`
        : `Catégorie « ${values.name} » créée.`,
    );
    onSuccess();
  });

  const errors = form.formState.errors;

  return (
    <>
      <DialogHeader>
        <DialogTitle>
          {isEdit ? `Modifier « ${section?.name} »` : "Nouvelle catégorie"}
        </DialogTitle>
        <DialogDescription>
          {isEdit
            ? "Renommer une catégorie met à jour tous les articles rattachés."
            : "Ajoutez une catégorie commerciale (Entrées, Plats, Desserts…)."}
        </DialogDescription>
      </DialogHeader>

      <form onSubmit={onSubmit} className="mt-4 flex flex-col gap-4" noValidate>
        <FormField
          htmlFor="section-name"
          label="Nom"
          required
          error={errors.name?.message}
        >
          <Input
            id="section-name"
            autoFocus
            autoComplete="off"
            disabled={submitting}
            {...form.register("name")}
            className="h-11"
            aria-invalid={errors.name ? true : undefined}
          />
        </FormField>

        <FormField
          htmlFor="section-description"
          label="Description"
          hint="Optionnel."
          error={errors.description?.message}
        >
          <Textarea
            id="section-description"
            rows={2}
            disabled={submitting}
            {...form.register("description")}
          />
        </FormField>

        <FormField
          htmlFor="section-status"
          label="Statut"
          error={errors.status?.message}
        >
          <select
            id="section-status"
            disabled={submitting}
            {...form.register("status")}
            className="h-11 w-full rounded-md border bg-background px-3 text-sm"
          >
            <option value="DRAFT">Brouillon</option>
            <option value="ACTIVE">Actif</option>
            <option value="ARCHIVED">Archivé</option>
          </select>
        </FormField>

        <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={submitting}
            className="h-11 w-full sm:w-auto"
          >
            Annuler
          </Button>
          <Button
            type="submit"
            disabled={submitting || !form.formState.isValid}
            aria-busy={submitting}
            className="h-11 w-full sm:w-auto"
          >
            {submitting
              ? "Enregistrement…"
              : isEdit
                ? "Enregistrer"
                : "Créer"}
          </Button>
        </div>
      </form>
    </>
  );
}