/*
path :           components/menu/MenuItems.tsx
tag :            ["menu", "items", "client", "dnd"]
projectId :      <UltimateBaseApp>
type :           component
generic :        false

role :           Liste des articles d'UNE section. Gère :
                 - DnD intra-section (SortableList sur les items de cette section) ;
                 - Modale de création/édition d'article (champs : nom, description,
                   imageUrl, recipeId, 5 booléens : vegetarian/vegan/spicy/
                   glutenFree/available) ;
                 - Suppression avec dialog de confirmation.

                 ⚠️ Section (string) est IMMUABLE après création (elle est
                 passée en contexte). Pour changer un article de section,
                 supprimer + recréer.

userStories :    ["*en tant qu'utilisateur je veux gérer les articles d'une catégorie"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";

import { useState } from "react";
import { toast } from "sonner";
import {
  Plus,
  Pencil,
  Trash2,
  Leaf,
  Flame,
  WheatOff,
  Ban,
} from "lucide-react";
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
import {
  createMenuItemSchema,
  type CreateMenuItemFormValues,
} from "@/lib/menu/schemas";
import {
  createMenuItemAction,
  updateMenuItemAction,
  deleteMenuItemAction,
  reorderMenuItemsAction,
} from "@/actions/menu/actions";
import type { MenuItemRow, RecipeRef } from "@/lib/menu/types";

export type MenuItemsProps = {
  workspaceId: string;
  teamId: string;
  menuId: string;
  sectionName: string;
  items: MenuItemRow[];
  recipes: RecipeRef[];
};

export function MenuItems({
  workspaceId,
  teamId,
  menuId,
  sectionName,
  items,
  recipes,
}: MenuItemsProps) {
  const [formOpen, setFormOpen] = useState(false);
  const [formMode, setFormMode] = useState<"create" | "edit">("create");
  const [editItem, setEditItem] = useState<MenuItemRow | undefined>(undefined);

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<MenuItemRow | undefined>(
    undefined,
  );
  const [deleting, setDeleting] = useState(false);

  const openCreate = () => {
    setFormMode("create");
    setEditItem(undefined);
    setFormOpen(true);
  };
  const openEdit = (item: MenuItemRow) => {
    setFormMode("edit");
    setEditItem(item);
    setFormOpen(true);
  };
  const openDelete = (item: MenuItemRow) => {
    setDeleteTarget(item);
    setDeleteOpen(true);
  };

  const handleReorder = async (next: MenuItemRow[]) => {
    const payload = next.map((it, index) => ({
      id: it.id,
      displayOrder: index,
    }));
    const result = await reorderMenuItemsAction(
      workspaceId,
      teamId,
      menuId,
      sectionName,
      payload,
    );
    if (!result.success) toast.error(result.error.message);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    const result = await deleteMenuItemAction(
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
    toast.success(`Article « ${deleteTarget.name} » supprimé.`);
    setDeleteOpen(false);
    setDeleteTarget(undefined);
  };

  return (
    <div className="flex flex-col gap-2">
      {items.length === 0 ? (
        <p className="rounded-md border border-dashed p-3 text-xs text-muted-foreground">
          Aucun article dans cette catégorie.
        </p>
      ) : (
        <SortableList
          items={items}
          onReorder={(activeId, overId) => {
            const oldIdx = items.findIndex((c) => c.id === activeId);
            const newIdx = items.findIndex((c) => c.id === overId);
            if (oldIdx === -1 || newIdx === -1 || oldIdx === newIdx) return;
            const next = [...items];
            const [moved] = next.splice(oldIdx, 1);
            next.splice(newIdx, 0, moved);
            return handleReorder(next);
          }}
          renderItem={(item: MenuItemRow) => (
            <div className="flex items-center gap-3 rounded-md border p-2">
              <DragHandle ariaLabel={`Réordonner ${item.name}`} />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1">
                  <span className="truncate text-sm font-medium">
                    {item.name}
                  </span>
                  {item.isVegetarian && (
                    <Badge variant="outline" className="text-xs">
                      <Leaf className="mr-1 h-3 w-3" /> Végé
                    </Badge>
                  )}
                  {item.isVegan && (
                    <Badge variant="outline" className="text-xs">
                      Vegan
                    </Badge>
                  )}
                  {item.isSpicy && (
                    <Badge variant="outline" className="text-xs">
                      <Flame className="mr-1 h-3 w-3" /> Épicé
                    </Badge>
                  )}
                  {item.isGlutenFree && (
                    <Badge variant="outline" className="text-xs">
                      <WheatOff className="mr-1 h-3 w-3" /> Sans gluten
                    </Badge>
                  )}
                  {!item.isAvailable && (
                    <Badge variant="destructive" className="text-xs">
                      <Ban className="mr-1 h-3 w-3" /> Rupture
                    </Badge>
                  )}
                </div>
                {item.description && (
                  <p className="truncate text-xs text-muted-foreground">
                    {item.description}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-11 w-11"
                  onClick={() => openEdit(item)}
                  aria-label={`Modifier ${item.name}`}
                >
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-11 w-11 text-destructive"
                  onClick={() => openDelete(item)}
                  aria-label={`Supprimer ${item.name}`}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        />
      )}

      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={openCreate}
        className="h-10 w-full sm:w-auto"
      >
        <Plus className="mr-2 h-4 w-4" />
        Ajouter un article
      </Button>

      <MenuItemFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        mode={formMode}
        workspaceId={workspaceId}
        teamId={teamId}
        menuId={menuId}
        sectionName={sectionName}
        item={editItem}
        recipes={recipes}
        onSuccess={() => setFormOpen(false)}
      />

      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Supprimer « {deleteTarget?.name} » ?</DialogTitle>
            <DialogDescription>Cette action est irréversible.</DialogDescription>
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

// ---------- Item form dialog (inline dans ce fichier) ----------

function MenuItemFormDialog({
  open,
  onOpenChange,
  mode,
  workspaceId,
  teamId,
  menuId,
  sectionName,
  item,
  recipes,
  onSuccess,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: "create" | "edit";
  workspaceId: string;
  teamId: string;
  menuId: string;
  sectionName: string;
  item?: MenuItemRow;
  recipes: RecipeRef[];
  onSuccess: () => void;
}) {
  const isEdit = mode === "edit" && item !== undefined;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-2xl">
        <MenuItemFormInner
          key={item?.id ?? "new"}
          isEdit={isEdit}
          workspaceId={workspaceId}
          teamId={teamId}
          menuId={menuId}
          sectionName={sectionName}
          item={item}
          recipes={recipes}
          onOpenChange={onOpenChange}
          onSuccess={onSuccess}
        />
      </DialogContent>
    </Dialog>
  );
}

function MenuItemFormInner({
  isEdit,
  workspaceId,
  teamId,
  menuId,
  sectionName,
  item,
  recipes,
  onOpenChange,
  onSuccess,
}: {
  isEdit: boolean;
  workspaceId: string;
  teamId: string;
  menuId: string;
  sectionName: string;
  item?: MenuItemRow;
  recipes: RecipeRef[];
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}) {
  const [submitting, setSubmitting] = useState(false);

  const form = useForm<CreateMenuItemFormValues>({
    resolver: zodResolver(createMenuItemSchema),
    mode: "onChange",
    defaultValues: {
      name: item?.name ?? "",
      description: item?.description ?? "",
      imageUrl: item?.imageUrl ?? "",
      recipeId: item?.recipeId ?? null,
      isVegetarian: item?.isVegetarian ?? false,
      isVegan: item?.isVegan ?? false,
      isSpicy: item?.isSpicy ?? false,
      isGlutenFree: item?.isGlutenFree ?? false,
      isAvailable: item?.isAvailable ?? true,
    },
  });

  const onSubmit = form.handleSubmit(async (values) => {
    setSubmitting(true);

    const payload = {
      name: values.name,
      description: values.description || undefined,
      imageUrl: values.imageUrl || undefined,
      recipeId: values.recipeId,
      isVegetarian: values.isVegetarian,
      isVegan: values.isVegan,
      isSpicy: values.isSpicy,
      isGlutenFree: values.isGlutenFree,
      isAvailable: values.isAvailable,
    };

    const result =
      isEdit && item
        ? await updateMenuItemAction(
            item.id,
            menuId,
            workspaceId,
            teamId,
            payload,
          )
        : await createMenuItemAction(
            workspaceId,
            teamId,
            menuId,
            sectionName,
            payload,
          );

    setSubmitting(false);

    if (!result.success) {
      if (result.error.fieldErrors) {
        for (const [field, errors] of Object.entries(
          result.error.fieldErrors,
        )) {
          form.setError(field as keyof CreateMenuItemFormValues, {
            message: errors[0],
          });
        }
      }
      toast.error(result.error.message);
      return;
    }

    toast.success(
      isEdit
        ? `Article « ${values.name} » mis à jour.`
        : `Article « ${values.name} » créé.`,
    );
    onSuccess();
  });

  const errors = form.formState.errors;

  return (
    <>
      <DialogHeader>
        <DialogTitle>
          {isEdit ? `Modifier « ${item?.name} »` : "Nouvel article"}
        </DialogTitle>
        <DialogDescription>
          Catégorie : <strong>{sectionName}</strong>
        </DialogDescription>
      </DialogHeader>

      <form onSubmit={onSubmit} className="mt-4 flex flex-col gap-4" noValidate>
        <FormField
          htmlFor="item-name"
          label="Nom"
          required
          error={errors.name?.message}
        >
          <Input
            id="item-name"
            autoFocus
            autoComplete="off"
            disabled={submitting}
            {...form.register("name")}
            className="h-11"
            aria-invalid={errors.name ? true : undefined}
          />
        </FormField>

        <FormField
          htmlFor="item-description"
          label="Description"
          hint="Optionnel."
          error={errors.description?.message}
        >
          <Textarea
            id="item-description"
            rows={2}
            disabled={submitting}
            {...form.register("description")}
          />
        </FormField>

        <FormField
          htmlFor="item-recipe"
          label="Recette liée"
          hint="Optionnel — la recette fournit les allergènes hérités."
          error={errors.recipeId?.message}
        >
          <select
            id="item-recipe"
            disabled={submitting}
            value={form.watch("recipeId") ?? ""}
            onChange={(e) =>
              form.setValue("recipeId", e.target.value || null, {
                shouldValidate: true,
              })
            }
            className="h-11 w-full rounded-md border bg-background px-3 text-sm"
          >
            <option value="">— Aucune —</option>
            {recipes.map((r) => (
              <option key={r.id} value={r.id}>
                {r.title}
              </option>
            ))}
          </select>
        </FormField>

        <FormField
          htmlFor="item-image"
          label="URL image"
          hint="Optionnel."
          error={errors.imageUrl?.message}
        >
          <Input
            id="item-image"
            type="url"
            autoComplete="off"
            disabled={submitting}
            {...form.register("imageUrl")}
            className="h-11"
          />
        </FormField>

        <fieldset className="flex flex-col gap-2 rounded-md border p-3">
          <legend className="px-1 text-xs uppercase text-muted-foreground">
            Caractéristiques
          </legend>
          <div className="grid grid-cols-2 gap-2">
            <CheckBoxField
              label="Végétarien"
              checked={form.watch("isVegetarian")}
              onChange={(v) =>
                form.setValue("isVegetarian", v, { shouldValidate: true })
              }
              disabled={submitting}
            />
            <CheckBoxField
              label="Vegan"
              checked={form.watch("isVegan")}
              onChange={(v) =>
                form.setValue("isVegan", v, { shouldValidate: true })
              }
              disabled={submitting}
            />
            <CheckBoxField
              label="Épicé"
              checked={form.watch("isSpicy")}
              onChange={(v) =>
                form.setValue("isSpicy", v, { shouldValidate: true })
              }
              disabled={submitting}
            />
            <CheckBoxField
              label="Sans gluten"
              checked={form.watch("isGlutenFree")}
              onChange={(v) =>
                form.setValue("isGlutenFree", v, { shouldValidate: true })
              }
              disabled={submitting}
            />
            <CheckBoxField
              label="Disponible"
              checked={form.watch("isAvailable")}
              onChange={(v) =>
                form.setValue("isAvailable", v, { shouldValidate: true })
              }
              disabled={submitting}
            />
          </div>
        </fieldset>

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

function CheckBoxField({
  label,
  checked,
  onChange,
  disabled,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <label
      className={`flex cursor-pointer items-center gap-2 rounded px-2 py-1 text-sm ${
        disabled ? "cursor-not-allowed opacity-60" : "hover:bg-muted"
      }`}
    >
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        disabled={disabled}
        className="h-4 w-4"
      />
      <span>{label}</span>
    </label>
  );
}