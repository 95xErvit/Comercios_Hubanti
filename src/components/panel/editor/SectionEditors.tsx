"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { usePanel } from "@/components/panel/PanelProvider";
import { ExtraContent, ProductTile, StoryContent } from "@/components/site/Wall";
import { Button } from "@/components/ui/Button";
import { ChipCheckbox, Toggle } from "@/components/ui/Choices";
import { FileField, SelectField, TextAreaField, TextField } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";
import { Pill, pillClass } from "@/components/ui/Pill";
import { PRACTICE_GROUPS, PRACTICES } from "@/lib/catalog";
import { cn } from "@/lib/cn";
import { readImage } from "@/lib/image";
import { createCategory, isMultiPage } from "@/lib/site";
import type { Product, ProductCategory, Section } from "@/lib/types";

/**
 * Formularios que aparecen dentro de una sección del muro al tocar "Editar".
 * Cada uno trabaja sobre una copia: "Cancelar" la descarta y "Guardar" la aplica.
 */

export function EditorActions({ onCancel, onSave, saveLabel = "Guardar" }: { onCancel: () => void; onSave: () => void; saveLabel?: string }) {
  return (
    <div className="flex justify-end gap-4 pt-1">
      <Button variant="terciario" icon="x" onClick={onCancel}>
        Cancelar
      </Button>
      <Button icon="check" onClick={onSave}>
        {saveLabel}
      </Button>
    </div>
  );
}

function FormGrid({ children }: { children: ReactNode }) {
  return <div className="grid grid-cols-1 gap-x-4 gap-y-5 xl:grid-cols-2">{children}</div>;
}

/* ---------- Historia ---------- */

export function StoryEditor({ section, onDone }: { section: Section; onDone: () => void }) {
  const { dispatch, showToast } = usePanel();
  const [draft, setDraft] = useState({ title: section.title, body: section.body, image: section.image });
  const [fileName, setFileName] = useState(section.image ? "foto-actual.jpg" : "");

  return (
    <>
      <div className="rounded-lg bg-gris-100 p-4 text-[14px]">
        <StoryContent section={{ ...section, ...draft }} />
      </div>
      <FormGrid>
        <TextField
          label="Título"
          value={draft.title}
          maxLength={40}
          onChange={(event) => setDraft({ ...draft, title: event.target.value })}
          hint="Máximo 40 caracteres."
        />
        <FileField
          label="Foto de la sección"
          buttonLabel="Cambiar foto"
          placeholder="Sube una foto"
          fileName={fileName}
          hint="Arrastra la imagen o haz clic para subirla"
          onFiles={async ([file]) => {
            setDraft({ ...draft, image: await readImage(file) });
            setFileName(file.name);
          }}
        />
        <TextAreaField
          label="Cuéntale a la gente tu historia"
          className="xl:col-span-2"
          rows={3}
          value={draft.body}
          placeholder="Empezamos en 2019 cultivando sin químicos en…"
          onChange={(event) => setDraft({ ...draft, body: event.target.value })}
          hint="Escribe como le hablarías a un cliente."
        />
      </FormGrid>
      <EditorActions
        onCancel={onDone}
        onSave={() => {
          dispatch({ type: "seccion", id: section.id, patch: { ...draft, title: draft.title.trim() || section.title } });
          showToast("Historia actualizada");
          onDone();
        }}
      />
    </>
  );
}

/* ---------- Productos ---------- */

const HOME_COUNTS = [3, 6, 9, 12];

export function ProductsEditor({ section, onDone }: { section: Section; onDone: () => void }) {
  const { site, dispatch, showToast } = usePanel();
  const [title, setTitle] = useState(section.title);
  const [settings, setSettings] = useState(site.productsSettings);
  const [products, setProducts] = useState<Product[]>(site.products);
  const [categories, setCategories] = useState<ProductCategory[]>(site.categories);
  const [dragId, setDragId] = useState<string | null>(null);

  const move = (id: string, offset: number) => {
    setProducts((current) => {
      const from = current.findIndex((product) => product.id === id);
      const to = from + offset;
      if (from < 0 || to < 0 || to >= current.length) return current;
      const next = [...current];
      const [item] = next.splice(from, 1);
      next.splice(to, 0, item);
      return next;
    });
  };

  const dropOn = (targetId: string) => {
    if (!dragId || dragId === targetId) return;
    setProducts((current) => {
      const next = current.filter((product) => product.id !== dragId);
      const index = next.findIndex((product) => product.id === targetId);
      const dragged = current.find((product) => product.id === dragId);
      if (!dragged) return current;
      next.splice(index, 0, dragged);
      return next;
    });
    setDragId(null);
  };

  return (
    <>
      <FormGrid>
        <TextField label="Título de la sección" value={title} maxLength={40} onChange={(event) => setTitle(event.target.value)} />
        {isMultiPage(site) && (
          <SelectField
            label="Cuántos mostrar en Inicio"
            value={String(settings.homeCount)}
            onChange={(value) => setSettings({ ...settings, homeCount: Number(value) })}
            options={HOME_COUNTS.map((count) => ({ value: String(count), label: `${count} productos` }))}
            hint="El resto se ve en la pestaña Productos."
          />
        )}
      </FormGrid>
      {site.siteType === "tienda" && (
        <CategoriesField categories={categories} products={products} onChange={setCategories} />
      )}
      <div className="flex flex-wrap gap-x-[140px] gap-y-3">
        <Toggle label="Mostrar precios" checked={settings.showPrices} onChange={(showPrices) => setSettings({ ...settings, showPrices })} />
        <Toggle
          label="Botón “Pedir por WhatsApp”"
          checked={settings.whatsappButton}
          onChange={(whatsappButton) => setSettings({ ...settings, whatsappButton })}
        />
      </div>
      <p className="text-xs text-gris-700">Arrastra para cambiar el orden. Toca un producto para editarlo u ocultarlo.</p>
      <ul className="grid grid-cols-2 gap-1.5 @3xl:grid-cols-3">
        <li>
          <NewProductTile />
        </li>
        {products.map((product) => (
          <li
            key={product.id}
            draggable
            onDragStart={() => setDragId(product.id)}
            onDragEnd={() => setDragId(null)}
            onDragOver={(event) => event.preventDefault()}
            onDrop={() => dropOn(product.id)}
            className={cn("relative transition-opacity", dragId === product.id && "opacity-40")}
          >
            {product.visible ? (
              <ProductTile site={{ ...site, productsSettings: settings }} product={product} />
            ) : (
              <div className="relative h-full min-h-[11em] rounded-lg border border-gris-300 bg-white @3xl:min-h-[15em]">
                <span className={pillClass("blanca", "absolute bottom-[0.6em] left-[0.6em]")}>Oculto</span>
              </div>
            )}
            <div className="absolute inset-x-2 top-2 flex items-center gap-1">
              <button
                type="button"
                aria-label={`Mover ${product.name}. Usa las flechas para cambiar el orden.`}
                onKeyDown={(event) => {
                  if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
                    event.preventDefault();
                    move(product.id, -1);
                  }
                  if (event.key === "ArrowRight" || event.key === "ArrowDown") {
                    event.preventDefault();
                    move(product.id, 1);
                  }
                }}
                className="grid size-7 cursor-grab place-items-center rounded-full border border-gris-300 bg-white text-gris-700 focus-visible:outline-2 focus-visible:outline-verde active:cursor-grabbing"
              >
                <GripIcon />
              </button>
              <div className="ml-auto flex gap-1">
                <Link href={`/admin/productos/nuevo?id=${product.id}`} className={pillClass("blanca", "gap-1 px-3 py-1.5 text-xs")}>
                  <Icon name="pencil-simple" className="size-3.5" />
                  Editar
                </Link>
                <Pill
                  className="gap-1 px-3 py-1.5 text-xs"
                  aria-label={`${product.visible ? "Ocultar" : "Mostrar"} ${product.name}`}
                  onClick={() =>
                    setProducts((current) =>
                      current.map((item) => (item.id === product.id ? { ...item, visible: !item.visible } : item)),
                    )
                  }
                >
                  <Icon name={product.visible ? "eye-slash" : "eye"} className="size-3.5" />
                  {product.visible ? "Ocultar" : "Mostrar"}
                </Pill>
              </div>
            </div>
          </li>
        ))}
      </ul>
      <EditorActions
        onCancel={onDone}
        onSave={() => {
          dispatch({ type: "seccion", id: section.id, patch: { title: title.trim() || section.title } });
          dispatch({ type: "ajustes-productos", patch: settings });
          if (site.siteType === "tienda") dispatch({ type: "categorias", categories });
          // Solo se aplican el orden y la visibilidad: el resto de cada producto (fotos, precio…)
          // se toma del estado actual, por si se editó en otra pantalla mientras esto estaba abierto.
          dispatch({
            type: "productos",
            products: products
              .map((draft) => {
                const current = site.products.find((product) => product.id === draft.id);
                return current ? { ...current, visible: draft.visible } : null;
              })
              .filter((product): product is Product => product !== null)
              .concat(site.products.filter((product) => !products.some((draft) => draft.id === product.id))),
          });
          showToast("Productos actualizados");
          onDone();
        }}
      />
    </>
  );
}

/** Categorías de la tienda: se muestran como filtros en la pestaña Productos. */
function CategoriesField({
  categories,
  products,
  onChange,
}: {
  categories: ProductCategory[];
  products: Product[];
  onChange: (categories: ProductCategory[]) => void;
}) {
  const [name, setName] = useState("");
  const [error, setError] = useState<string | undefined>();
  const add = () => {
    const clean = name.trim();
    if (!clean) return setError("Escribe el nombre de la categoría.");
    if (categories.some((category) => category.name.toLowerCase() === clean.toLowerCase())) return setError("Esa categoría ya existe.");
    onChange([...categories, createCategory(clean)]);
    setName("");
    setError(undefined);
  };
  return (
    <fieldset className="flex flex-col gap-3 rounded-lg border border-gris-300 p-4">
      <legend className="px-1 text-sm font-semibold text-gris-900">Categorías de tu tienda</legend>
      <p className="text-xs text-gris-700">
        Agrupa tus productos (por ejemplo: camisetas, jeans, polos). Tus clientes las ven como filtros en la pestaña Productos. Cada
        producto se asigna al editarlo.
      </p>
      {categories.length > 0 ? (
        <ul className="flex flex-wrap gap-2">
          {categories.map((category) => {
            const count = products.filter((product) => product.categoryId === category.id).length;
            return (
              <li key={category.id} className="animar-entrada inline-flex items-center gap-1.5 rounded-full border border-gris-300 bg-white py-1 pr-1 pl-3 text-sm text-gris-900">
                {category.name}
                <span className="text-xs text-gris-500">{count}</span>
                <button
                  type="button"
                  aria-label={`Quitar la categoría ${category.name}`}
                  onClick={() => onChange(categories.filter((item) => item.id !== category.id))}
                  className="grid size-6 place-items-center rounded-full text-gris-700 transition-colors hover:bg-gris-100 hover:text-peligro focus-visible:outline-2 focus-visible:outline-verde"
                >
                  <Icon name="x" className="size-3.5" />
                </button>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="text-sm text-gris-700">Aún no tienes categorías.</p>
      )}
      <div className="flex items-start gap-3">
        <TextField
          className="max-w-[320px] flex-1"
          label="Nueva categoría"
          hideLabel
          icon="tag"
          placeholder="Ej. Camisetas"
          value={name}
          maxLength={30}
          error={error}
          onChange={(event) => {
            setName(event.target.value);
            setError(undefined);
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              add();
            }
          }}
        />
        <Button variant="secundario" icon="plus" onClick={add}>
          Agregar categoría
        </Button>
      </div>
      <p className="text-[11px] text-gris-700">Si quitas una categoría, sus productos quedan sin categoría (no se borran).</p>
    </fieldset>
  );
}

export function NewProductTile() {
  return (
    <Link
      href="/admin/productos/nuevo"
      className="group flex h-full min-h-[11em] flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-gris-500 bg-gris-100 font-sans text-gris-700 transition-colors duration-200 hover:border-verde hover:bg-white hover:text-verde focus-visible:outline-2 focus-visible:outline-verde @3xl:min-h-[15em]"
    >
      <span className="grid size-10 place-items-center rounded-full border border-current transition-transform duration-300 group-hover:scale-110 group-hover:rotate-90">
        <Icon name="plus" className="size-5" />
      </span>
      <span className="text-[13px] font-semibold">Nuevo producto</span>
    </Link>
  );
}

function GripIcon() {
  return (
    <svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12" fill="currentColor">
      <circle cx="4" cy="2.5" r="1" />
      <circle cx="8" cy="2.5" r="1" />
      <circle cx="4" cy="6" r="1" />
      <circle cx="8" cy="6" r="1" />
      <circle cx="4" cy="9.5" r="1" />
      <circle cx="8" cy="9.5" r="1" />
    </svg>
  );
}

/* ---------- Prácticas ---------- */

export function PracticesEditor({ section, onDone }: { section: Section; onDone: () => void }) {
  const { site, dispatch, updateFlags, showToast } = usePanel();
  const [selected, setSelected] = useState<string[]>(site.practiceIds);
  const [note, setNote] = useState(site.practices.note);
  const [evidence, setEvidence] = useState<string[]>([]);

  const toggle = (id: string, checked: boolean) =>
    setSelected((current) => (checked ? [...current, id] : current.filter((item) => item !== id)));

  return (
    <>
      <p className="text-xs text-gris-700">Marca tus prácticas. Se muestran como “declaradas por el comercio”.</p>
      {PRACTICE_GROUPS.map((group) => (
        <fieldset key={group.id} className="flex flex-col gap-2.5">
          <legend className="mb-2.5 text-sm font-semibold text-gris-900">{group.name}</legend>
          <div className="flex flex-wrap gap-2">
            {PRACTICES.filter((practice) => practice.group === group.id).map((practice) => (
              <ChipCheckbox
                key={practice.id}
                addMode
                label={practice.label}
                checked={selected.includes(practice.id)}
                onChange={(checked) => toggle(practice.id, checked)}
              />
            ))}
          </div>
        </fieldset>
      ))}
      <TextField
        label="Cuéntalo con tus palabras (opcional)"
        value={note}
        placeholder="Compostamos todo lo que sobra de la cosecha…"
        onChange={(event) => setNote(event.target.value)}
        hint="Aparece debajo de tus prácticas."
      />
      <FileField
        className="max-w-[440px]"
        label="Evidencias (opcional)"
        buttonLabel="Subir fotos"
        placeholder="Fotos de tu proceso"
        multiple
        fileName={evidence.length ? evidence.join(", ") : undefined}
        hint="Más adelante podrás pedir el sello verificado."
        onFiles={(files) => setEvidence(files.map((file) => file.name))}
      />
      <EditorActions
        onCancel={onDone}
        onSave={() => {
          dispatch({ type: "practicas", practiceIds: selected, patch: { note } });
          updateFlags({ practicesReviewed: true });
          showToast(`${section.title}: prácticas guardadas`);
          onDone();
        }}
      />
    </>
  );
}

/* ---------- Secciones agregadas ---------- */

export function ExtraEditor({ section, onDone }: { section: Section; onDone: () => void }) {
  const { dispatch, showToast } = usePanel();
  const [draft, setDraft] = useState({ title: section.title, body: section.body });
  return (
    <>
      <div className="rounded-lg bg-gris-100 p-4 text-[14px]">
        <ExtraContent section={{ ...section, ...draft }} />
      </div>
      <TextField
        label="Título"
        value={draft.title}
        maxLength={40}
        onChange={(event) => setDraft({ ...draft, title: event.target.value })}
        hint="Máximo 40 caracteres."
      />
      <TextAreaField
        label="Contenido"
        rows={3}
        value={draft.body}
        placeholder="Escribe aquí lo que quieres contar en esta sección."
        onChange={(event) => setDraft({ ...draft, body: event.target.value })}
      />
      <EditorActions
        onCancel={onDone}
        onSave={() => {
          dispatch({ type: "seccion", id: section.id, patch: { ...draft, title: draft.title.trim() || section.title } });
          showToast("Sección actualizada");
          onDone();
        }}
      />
    </>
  );
}
