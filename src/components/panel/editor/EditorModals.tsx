"use client";

import { useState } from "react";
import { usePanel } from "@/components/panel/PanelProvider";
import { Button } from "@/components/ui/Button";
import { ChipCheckbox, Toggle } from "@/components/ui/Choices";
import { SelectField, TextField } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";
import { Modal } from "@/components/ui/Modal";
import { CATEGORIES, EXTRA_SECTIONS, getPractice, PAGE_STARTERS, PRACTICES } from "@/lib/catalog";
import { cn } from "@/lib/cn";
import { readImage } from "@/lib/image";
import { createPage } from "@/lib/site";
import type { ExtraSectionType, PageStarter, Profile, SitePage } from "@/lib/types";
import { FilePill } from "./FilePill";

/* ---------- Editar perfil ---------- */

export function EditProfileModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Modal open={open} onClose={onClose} title="Editar perfil" description="Así te verán tus clientes en la parte de arriba de tu página.">
      {/* El formulario se monta al abrir: siempre parte de los datos actuales. */}
      {open && <ProfileForm onClose={onClose} />}
    </Modal>
  );
}

function ProfileForm({ onClose }: { onClose: () => void }) {
  const { site, dispatch, showToast } = usePanel();
  const [draft, setDraft] = useState<Profile>(site.profile);
  const [practiceIds, setPracticeIds] = useState<string[]>(site.practiceIds);
  const set = (patch: Partial<Profile>) => setDraft((current) => ({ ...current, ...patch }));
  const suggestions = PRACTICES.filter((practice) => !practiceIds.includes(practice.id)).slice(0, 2);

  return (
    <form
      className="flex flex-col gap-5"
      onSubmit={(event) => {
        event.preventDefault();
        dispatch({ type: "perfil", patch: { ...draft, name: draft.name.trim() || site.profile.name } });
        dispatch({ type: "practicas", practiceIds });
        showToast("Perfil actualizado");
        onClose();
      }}
    >
      <div className="relative flex h-[138px] items-end justify-end overflow-hidden rounded-lg bg-gris-300 p-3">
        {draft.coverImage && (
          // eslint-disable-next-line @next/next/no-img-element -- imagen local del comercio (data URL)
          <img src={draft.coverImage} alt="" className="absolute inset-0 size-full object-cover" />
        )}
        <FilePill className="relative" onFile={async (file) => set({ coverImage: await readImage(file, 1600) })}>
          <Icon name="upload-simple" className="size-4" />
          Cambiar portada
        </FilePill>
      </div>

      <div className="flex items-center gap-4">
        <div className="grid size-[84px] shrink-0 place-items-center overflow-hidden rounded-full bg-gris-500 text-sm font-semibold text-white">
          {draft.logoImage ? (
            // eslint-disable-next-line @next/next/no-img-element -- imagen local del comercio (data URL)
            <img src={draft.logoImage} alt="Logo actual" className="size-full object-cover" />
          ) : (
            "Logo"
          )}
        </div>
        <div className="flex flex-col items-start gap-2">
          <FilePill onFile={async (file) => set({ logoImage: await readImage(file, 600) })}>
            <Icon name="upload-simple" className="size-4" />
            Subir logo
          </FilePill>
          <p className="text-[11px] text-gris-700">PNG o JPG, cuadrado, mínimo 200 px</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-x-4 gap-y-5">
        <TextField label="Nombre del emprendimiento" value={draft.name} required onChange={(event) => set({ name: event.target.value })} />
        <SelectField
          label="Categoría"
          value={draft.categoryId}
          onChange={(value) => set({ categoryId: value })}
          options={CATEGORIES.map((category) => ({ value: category.id, label: category.name }))}
        />
        <TextField label="Ciudad" value={draft.city} onChange={(event) => set({ city: event.target.value })} />
        <TextField
          label="WhatsApp"
          inputMode="tel"
          value={draft.whatsapp}
          placeholder="+57 300 000 0000"
          onChange={(event) => set({ whatsapp: event.target.value })}
          hint="Aquí llegan los pedidos."
        />
        <TextField
          className="col-span-2"
          label="Descripción corta"
          value={draft.bio}
          maxLength={150}
          onChange={(event) => set({ bio: event.target.value })}
          hint="Máximo 150 caracteres, como la bio de Instagram."
        />
      </div>

      <fieldset className="flex flex-col gap-3">
        <legend className="mb-3 text-sm font-semibold text-gris-900">Prácticas que se muestran en tu perfil</legend>
        <div className="flex flex-wrap gap-2">
          {practiceIds.map((id) => (
            <ChipCheckbox
              key={id}
              label={getPractice(id)?.label ?? id}
              checked
              onChange={() => setPracticeIds((current) => current.filter((item) => item !== id))}
            />
          ))}
          {suggestions.map((practice) => (
            <ChipCheckbox
              key={practice.id}
              addMode
              label={practice.label}
              checked={false}
              onChange={() => setPracticeIds((current) => [...current, practice.id])}
            />
          ))}
        </div>
        <p className="text-xs text-ayuda">En tu perfil se ven las tres primeras.</p>
      </fieldset>

      <div className="flex justify-end gap-4">
        <Button variant="terciario" icon="x" onClick={onClose}>
          Cancelar
        </Button>
        <Button type="submit" icon="check">
          Guardar cambios
        </Button>
      </div>
    </form>
  );
}

/* ---------- Tarjetas con miniatura (Agregar sección / Empieza desde) ---------- */

function ThumbChoice({
  selected,
  title,
  description,
  onSelect,
  name,
}: {
  selected: boolean;
  title: string;
  description?: string;
  onSelect: () => void;
  name: string;
}) {
  return (
    <label
      className={cn(
        "flex cursor-pointer flex-col gap-2 rounded-lg p-2 transition-colors",
        "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-verde",
        selected ? "border-2 border-verde bg-verde-claro" : "border border-gris-300 bg-white hover:border-gris-500",
      )}
    >
      <input type="radio" name={name} checked={selected} onChange={onSelect} className="sr-only" />
      <span aria-hidden="true" className={cn("h-[52px] rounded-md", selected ? "bg-white/70" : "bg-gris-100")} />
      <span className="flex flex-col gap-0.5">
        <span className="text-xs font-semibold text-gris-900">{title}</span>
        {description && <span className="text-[10px] text-gris-700">{description}</span>}
      </span>
    </label>
  );
}

/* ---------- Agregar sección ---------- */

export function AddSectionModal({
  open,
  onClose,
  onAdd,
}: {
  open: boolean;
  onClose: () => void;
  onAdd: (type: ExtraSectionType) => void;
}) {
  const [type, setType] = useState<ExtraSectionType>("resenas");
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Agregar sección"
      description="Elige qué quieres sumar a tu página. Luego la puedes mover, editar u ocultar."
      footer={
        <>
          <Button variant="terciario" icon="x" onClick={onClose}>
            Cancelar
          </Button>
          <Button icon="plus" onClick={() => onAdd(type)}>
            Agregar sección
          </Button>
        </>
      }
    >
      <fieldset>
        <legend className="sr-only">Tipo de sección</legend>
        <div className="grid grid-cols-4 gap-3">
          {EXTRA_SECTIONS.map((option) => (
            <ThumbChoice
              key={option.type}
              name="tipo-seccion"
              title={option.name}
              description={option.description}
              selected={type === option.type}
              onSelect={() => setType(option.type)}
            />
          ))}
        </div>
      </fieldset>
    </Modal>
  );
}

/* ---------- Agregar página ---------- */

export function AddPageModal({
  open,
  onClose,
  onCreate,
}: {
  open: boolean;
  onClose: () => void;
  onCreate: (page: SitePage) => void;
}) {
  return (
    <Modal open={open} onClose={onClose} title="Agregar página" description="Las páginas aparecen como pestañas en el menú de tu sitio. El contacto ya está en el pie de página.">
      {open && <PageForm onClose={onClose} onCreate={onCreate} />}
    </Modal>
  );
}

function PageForm({ onClose, onCreate }: { onClose: () => void; onCreate: (page: SitePage) => void }) {
  const [name, setName] = useState("");
  const [starter, setStarter] = useState<PageStarter>("blog");
  const [showInMenu, setShowInMenu] = useState(true);

  return (
    <form
      className="flex flex-col gap-5"
      onSubmit={(event) => {
        event.preventDefault();
        onCreate(createPage(name, starter, showInMenu));
      }}
    >
      <TextField
        label="Nombre de la página"
        value={name}
        maxLength={24}
        placeholder="Ej. Recetas"
        onChange={(event) => setName(event.target.value)}
        hint="Así se verá en la pestaña."
      />
      <fieldset>
        <legend className="mb-3 text-sm font-semibold text-gris-900">Empieza desde</legend>
        <div className="grid grid-cols-4 gap-2.5">
          {PAGE_STARTERS.map((option) => (
            <ThumbChoice
              key={option.id}
              name="empieza-desde"
              title={option.name}
              selected={starter === option.id}
              onSelect={() => setStarter(option.id)}
            />
          ))}
        </div>
      </fieldset>
      <Toggle label="Mostrar en el menú" checked={showInMenu} onChange={setShowInMenu} />
      <div className="flex justify-end gap-3">
        <Button variant="terciario" icon="x" onClick={onClose}>
          Cancelar
        </Button>
        <Button type="submit" icon="plus">
          Crear página
        </Button>
      </div>
    </form>
  );
}

/** Confirmación antes de quitar una sección o una página (no se puede deshacer). */
export function ConfirmRemoveModal({
  target,
  onCancel,
  onConfirm,
}: {
  target: { kind: "seccion" | "pagina"; name: string; detail?: string } | null;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const kind = target?.kind === "pagina" ? "página" : "sección";
  return (
    <Modal
      open={target !== null}
      onClose={onCancel}
      title={target ? `¿Quitar la ${kind} “${target.name}”?` : ""}
      description={
        target?.detail ??
        `La ${kind} desaparece de tu página y de este editor. Si solo quieres esconderla un tiempo, mejor ocúltala.`
      }
      className="max-w-[520px]"
      footer={
        <>
          <Button variant="terciario" icon="x" onClick={onCancel}>
            Cancelar
          </Button>
          <Button variant="peligro" icon="trash" onClick={onConfirm}>
            Quitar {kind}
          </Button>
        </>
      }
    >
      <p className="flex items-start gap-2 rounded-lg bg-gris-100 px-4 py-3 text-sm text-gris-700">
        <Icon name="eye-slash" className="mt-0.5 size-4 shrink-0" />
        Ocultar la deja guardada para volver a mostrarla cuando quieras. Quitar la borra.
      </p>
    </Modal>
  );
}
