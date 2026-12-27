"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { PageTitle, PanelCard, CardLabel } from "@/components/panel/PanelUi";
import { usePanel } from "@/components/panel/PanelProvider";
import { Button, ButtonLink } from "@/components/ui/Button";
import { ChipCheckbox, Toggle } from "@/components/ui/Choices";
import { FileField, SelectField, TextField } from "@/components/ui/Field";
import { getPlan, getSiteKind, PRACTICES } from "@/lib/catalog";
import { cn } from "@/lib/cn";
import { formatPrice } from "@/lib/format";
import { readImage } from "@/lib/image";
import { createCategory, emptyProduct, productLimit, siteCrumbs } from "@/lib/site";
import type { Product } from "@/lib/types";

const MAX_PHOTOS = 5;

export default function ProductFormPage() {
  return (
    <Suspense>
      <ProductFormWithParams />
    </Suspense>
  );
}

function ProductFormWithParams() {
  const id = useSearchParams().get("id");
  return <ProductForm key={id ?? "nuevo"} productId={id} />;
}

/** Cargar o editar un producto: información a la izquierda, fotos y vista previa a la derecha. */
function ProductForm({ productId }: { productId: string | null }) {
  const router = useRouter();
  const { site, dispatch, showToast } = usePanel();
  const existing = productId ? site.products.find((product) => product.id === productId) : undefined;
  const [product, setProduct] = useState<Product>(() => existing ?? emptyProduct());
  const [priceText, setPriceText] = useState(existing ? String(existing.price) : "");
  const [stockText, setStockText] = useState(existing ? String(existing.stock) : "");
  const [error, setError] = useState<string | null>(null);
  const plan = getPlan(site.plan);
  const limit = productLimit(site);
  const limitReached = !existing && limit !== null && site.products.length >= limit;
  const [newCategory, setNewCategory] = useState("");
  const set = (patch: Partial<Product>) => setProduct((current) => ({ ...current, ...patch }));

  // Las prácticas del producto salen de las que declaró el comercio (y las ya marcadas).
  const practiceOptions = PRACTICES.filter(
    (practice) => site.practiceIds.includes(practice.id) || product.practiceIds.includes(practice.id),
  );

  const save = () => {
    if (!product.name.trim()) {
      setError("Escribe el nombre del producto.");
      document.getElementById("nombre-producto")?.focus();
      return;
    }
    if (limitReached) return;
    // Una categoría escrita y no agregada también se crea al guardar.
    let categoryId = product.categoryId;
    if (site.siteType === "tienda" && newCategory.trim()) {
      const category = createCategory(newCategory);
      dispatch({ type: "categorias", categories: [...site.categories, category] });
      categoryId = category.id;
    }
    dispatch({
      type: "guardar-producto",
      product: { ...product, categoryId, name: product.name.trim(), price: Number(priceText) || 0, stock: Number(stockText) || 0 },
    });
    showToast(existing ? "Producto actualizado" : "Producto agregado a tu vitrina");
    router.push("/admin/editor");
  };

  return (
    <form
      className="flex  flex-col gap-6"
      onSubmit={(event) => {
        event.preventDefault();
        save();
      }}
      noValidate
    >
      <PageTitle
        breadcrumbs={[
          ...siteCrumbs(site),
          { label: existing ? `Editar: ${existing.name}` : "Nuevo producto" },
        ]}
        title={existing ? "Editar producto" : "Nuevo producto"}
        actions={
          <>
            <ButtonLink href="/admin/editor" variant="terciario" icon="x">
              Cancelar
            </ButtonLink>
            <Button type="submit" disabled={limitReached} icon="floppy-disk">
              Guardar producto
            </Button>
          </>
        }
      />

      {limitReached && (
        <p role="alert" className="rounded-lg border border-rosa bg-white px-4 py-3 text-sm text-gris-900">
          {site.siteType === "landing"
            ? "Tu landing no tiene productos. Para mostrarlos usa tu web (plan Crece) o tu tienda (plan Florece) desde Mis sitios."
            : `Llegaste al límite de ${limit} productos del plan ${plan.name}. Mejora tu plan para agregar más.`}
        </p>
      )}

      <div className="grid grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] items-start gap-6">
        <PanelCard title="Información" className="gap-5 p-7">
          <TextField
            id="nombre-producto"
            label="Nombre del producto"
            value={product.name}
            placeholder="Ej. Miel de abejas 500 g"
            onChange={(event) => {
              set({ name: event.target.value });
              setError(null);
            }}
            error={error ?? undefined}
            hint="Usa un nombre claro y corto."
            required
          />
          <TextField
            label="Precio (COP)"
            inputMode="numeric"
            value={priceText}
            placeholder="$ 0"
            onChange={(event) => setPriceText(event.target.value.replace(/\D/g, ""))}
            hint={priceText ? `Se verá como ${formatPrice(Number(priceText))}. Incluye impuestos si aplica.` : "Incluye impuestos si aplica."}
          />
          <TextField
            label="Unidades disponibles"
            inputMode="numeric"
            value={stockText}
            placeholder="0"
            onChange={(event) => setStockText(event.target.value.replace(/\D/g, ""))}
            hint="Te avisamos cuando se agote."
          />
          <TextField
            label="Descripción"
            value={product.description}
            placeholder="Cuéntale al cliente qué lo hace especial"
            onChange={(event) => set({ description: event.target.value })}
            hint="Ingredientes, materiales, cuidados."
          />
          {site.siteType === "tienda" && (
            <div className="flex flex-col gap-3">
              <SelectField
                label="Categoría"
                placeholder={site.categories.length ? "Sin categoría" : "Aún no tienes categorías"}
                hint={`Tus clientes filtran por categoría en ${getSiteKind(site.siteType).mine.toLowerCase()}.`}
                value={product.categoryId}
                disabled={site.categories.length === 0}
                options={[{ value: "", label: "Sin categoría" }, ...site.categories.map((category) => ({ value: category.id, label: category.name }))]}
                onChange={(categoryId) => {
                  set({ categoryId });
                  setNewCategory("");
                }}
              />
              <TextField
                label="O crea una categoría nueva"
                icon="tag"
                placeholder="Ej. Camisetas"
                maxLength={30}
                value={newCategory}
                onChange={(event) => setNewCategory(event.target.value)}
                hint="Se crea al guardar el producto."
              />
            </div>
          )}
          <fieldset className="flex flex-col gap-2.5">
            <legend className="mb-2.5 text-base font-semibold text-gris-900">Prácticas de este producto</legend>
            {practiceOptions.length ? (
              <div className="flex flex-wrap gap-2">
                {practiceOptions.map((practice) => (
                  <ChipCheckbox
                    key={practice.id}
                    addMode
                    label={practice.label}
                    checked={product.practiceIds.includes(practice.id)}
                    onChange={(checked) =>
                      set({
                        practiceIds: checked
                          ? [...product.practiceIds, practice.id]
                          : product.practiceIds.filter((item) => item !== practice.id),
                      })
                    }
                  />
                ))}
              </div>
            ) : (
              <p className="text-sm text-gris-700">Primero declara tus prácticas en Huella verde.</p>
            )}
          </fieldset>
          <Toggle label="Mostrar en productos destacados" checked={product.featured} onChange={(featured) => set({ featured })} />
        </PanelCard>

        <PanelCard title="Fotos" className="gap-4 p-7">
          <FileField
            label="Fotos del producto"
            buttonLabel="Subir fotos"
            placeholder={`Hasta ${MAX_PHOTOS} imágenes`}
            fileName={product.photos.length ? `${product.photos.length} de ${MAX_PHOTOS} fotos` : undefined}
            multiple
            hint="JPG o PNG, fondo claro recomendado. Toca una foto para hacerla la principal."
            onFiles={async (files) => {
              const room = MAX_PHOTOS - product.photos.length;
              const images = await Promise.all(files.slice(0, room).map((file) => readImage(file, 900)));
              setProduct((current) => ({ ...current, photos: [...current.photos, ...images].slice(0, MAX_PHOTOS) }));
            }}
          />
          <ul aria-label="Fotos cargadas" className="flex flex-wrap gap-2">
            {product.photos.map((photo, index) => (
              <li key={index} className="animar-entrada relative size-16">
                <button
                  type="button"
                  disabled={index === 0}
                  title={index === 0 ? "Foto principal" : "Hacer principal"}
                  aria-label={index === 0 ? `Foto ${index + 1}, principal` : `Hacer principal la foto ${index + 1}`}
                  onClick={() => set({ photos: [photo, ...product.photos.filter((_, item) => item !== index)] })}
                  className={cn(
                    "group block size-full overflow-hidden rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-verde",
                    index === 0 ? "ring-2 ring-verde ring-offset-1" : "cursor-pointer",
                  )}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- imagen local del comercio (data URL) */}
                  <img src={photo} alt="" className="size-full object-cover transition-transform duration-300 group-enabled:group-hover:scale-105" />
                  {index === 0 && (
                    <span className="absolute inset-x-0 bottom-0 bg-verde/85 py-0.5 text-center text-[9px] font-semibold text-white">Principal</span>
                  )}
                </button>
                <button
                  type="button"
                  aria-label={`Quitar foto ${index + 1}`}
                  onClick={() => set({ photos: product.photos.filter((_, item) => item !== index) })}
                  className="absolute -top-1.5 -right-1.5 grid size-5 place-items-center rounded-full bg-gris-900 text-[11px] text-white focus-visible:outline-2 focus-visible:outline-verde"
                >
                  ×
                </button>
              </li>
            ))}
            {Array.from({ length: Math.max(0, 3 - product.photos.length) }, (_, index) => (
              <li key={`vacio-${index}`} aria-hidden="true" className="grid size-16 place-items-center rounded-md bg-gris-300 text-xs text-gris-700">
                +
              </li>
            ))}
          </ul>
          <CardLabel as="p">Así se verá</CardLabel>
          <div className="flex flex-col gap-2 rounded-lg bg-gris-100 p-2.5">
            <div className="relative grid aspect-[411/145] place-items-center overflow-hidden rounded-md bg-gris-300 text-sm text-gris-700">
              {product.photos[0] ? (
                // eslint-disable-next-line @next/next/no-img-element -- imagen local del comercio (data URL)
                <img src={product.photos[0]} alt="" className="absolute inset-0 size-full object-cover" />
              ) : (
                "Foto del producto"
              )}
            </div>
            <p className="text-sm font-semibold text-gris-900">{product.name || "Miel de abejas 500 g"}</p>
            <p className="text-xs text-gris-700">{formatPrice(Number(priceText) || 0)}</p>
          </div>
        </PanelCard>
      </div>
    </form>
  );
}
