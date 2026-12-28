"use client";

import { useId, useMemo, useState } from "react";
import { PRODUCT_SORTS, type ProductSort } from "@/lib/catalog";
import { cn } from "@/lib/cn";
import { filterProducts } from "@/lib/site";
import type { Product, Site } from "@/lib/types";
import { useLayout } from "./Wall";

/**
 * Catálogo de la pestaña Productos (web y tienda): buscador, orden y, en la tienda, categorías.
 * Lo usan la página publicada y el editor, para que el comercio vea lo mismo que sus clientes.
 */
export function useCatalog(site: Site, products: Product[]) {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<ProductSort>("destacados");
  const [categoryId, setCategoryId] = useState("");
  // Si se borra la categoría elegida, el filtro vuelve a "Todas".
  const category = site.categories.some((item) => item.id === categoryId) ? categoryId : "";
  const filtered = useMemo(
    () => filterProducts(products, { query, sort, categoryId: category }),
    [products, query, sort, category],
  );
  return { query, setQuery, sort, setSort, categoryId: category, setCategoryId, filtered, total: products.length };
}

type Catalog = ReturnType<typeof useCatalog>;

export function CatalogToolbar({ site, catalog }: { site: Site; catalog: Catalog }) {
  const searchId = useId();
  const sortId = useId();
  const field =
    "h-[2.6em] rounded-site border border-site-border bg-site-surface text-[0.875em] text-site-text transition-[border-color,box-shadow] focus:border-site-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-site-primary/30";
  const categories = site.siteType === "tienda" ? site.categories : [];

  return (
    <div className="flex flex-col gap-[0.75em]">
      <div className="flex flex-col gap-[0.5em] @xl:flex-row @xl:items-center">
        <label htmlFor={searchId} className="sr-only">
          Buscar productos
        </label>
        <div className="relative min-w-0 flex-1">
          <span
            aria-hidden="true"
            className="icono pointer-events-none absolute top-1/2 left-[0.8em] size-[1em] -translate-y-1/2 text-site-muted"
            style={{ maskImage: "url(/icons/magnifying-glass.svg)", WebkitMaskImage: "url(/icons/magnifying-glass.svg)" }}
          />
          <input
            id={searchId}
            type="search"
            value={catalog.query}
            onChange={(event) => catalog.setQuery(event.target.value)}
            placeholder="Buscar productos"
            className={cn(field, "w-full pr-[0.9em] pl-[2.4em] placeholder:text-site-muted")}
          />
        </div>
        <div className="flex items-center gap-[0.5em]">
          <label htmlFor={sortId} className="shrink-0 text-[0.8em] text-site-muted">
            Ordenar por
          </label>
          <select
            id={sortId}
            value={catalog.sort}
            onChange={(event) => catalog.setSort(event.target.value as ProductSort)}
            className={cn(field, "min-w-0 flex-1 cursor-pointer pr-[0.6em] pl-[0.75em] @xl:flex-none")}
          >
            {PRODUCT_SORTS.map((option) => (
              <option key={option.id} value={option.id}>
                {option.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {categories.length > 0 && <CategoryFilter site={site} catalog={catalog} field={field} />}

      <p aria-live="polite" className="text-[0.8em] text-site-muted">
        {catalog.filtered.length === catalog.total
          ? `${catalog.total} ${catalog.total === 1 ? "producto" : "productos"}`
          : `${catalog.filtered.length} de ${catalog.total} productos`}
      </p>
    </div>
  );
}

/** Filtro por categoría de la tienda, con la forma de la disposición: chips, chips con foto, texto o lista. */
function CategoryFilter({ site, catalog, field }: { site: Site; catalog: Catalog; field: string }) {
  const { filter } = useLayout();
  const selectId = useId();
  const options = [{ id: "", name: "Todas" }, ...site.categories];

  if (filter === "desplegable") {
    return (
      <div className="flex items-center gap-[0.5em]">
        <label htmlFor={selectId} className="shrink-0 text-[0.8em] text-site-muted">
          Categoría
        </label>
        <select
          id={selectId}
          value={catalog.categoryId}
          onChange={(event) => catalog.setCategoryId(event.target.value)}
          className={cn(field, "min-w-0 cursor-pointer pr-[0.6em] pl-[0.75em] @xl:min-w-[14em]")}
        >
          {options.map((category) => (
            <option key={category.id || "todas"} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </div>
    );
  }

  // Foto de cada categoría: la del primer producto que tenga una.
  const photoOf = (categoryId: string) =>
    site.products.find((product) => product.visible && (!categoryId || product.categoryId === categoryId) && product.photos[0])?.photos[0];

  return (
    <div
      role="group"
      aria-label="Categorías"
      className={cn("flex overflow-x-auto pb-[0.25em] [scrollbar-width:thin]", filter === "texto" ? "gap-[1.5em]" : "gap-[0.5em]")}
    >
      {options.map((category) => {
        const active = catalog.categoryId === category.id;
        const photo = filter === "miniaturas" ? photoOf(category.id) : undefined;
        return (
          <button
            key={category.id || "todas"}
            type="button"
            aria-pressed={active}
            onClick={() => catalog.setCategoryId(category.id)}
            className={cn(
              "inline-flex shrink-0 items-center text-[0.875em] whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-site-primary",
              filter === "texto"
                ? cn("py-[0.3em] underline-offset-[0.4em]", active ? "font-semibold text-site-text underline decoration-site-primary decoration-2" : "text-site-muted hover:text-site-text")
                : cn(
                    "rounded-full border font-semibold",
                    filter === "miniaturas" ? "gap-[0.5em] py-[0.3em] pr-[0.9em] pl-[0.3em]" : "px-[0.875em] py-[0.5em]",
                    active ? "border-site-primary bg-site-primary text-site-on-primary" : "border-site-border bg-site-surface text-site-text hover:bg-site-soft",
                  ),
            )}
          >
            {filter === "miniaturas" && (
              <span aria-hidden="true" className="size-[2em] shrink-0 overflow-hidden rounded-full bg-site-soft">
                {photo && (
                  // eslint-disable-next-line @next/next/no-img-element -- imagen local del comercio (data URL)
                  <img src={photo} alt="" className="size-full object-cover" />
                )}
              </span>
            )}
            {category.name}
          </button>
        );
      })}
    </div>
  );
}

export function CatalogEmpty({ onReset }: { onReset: () => void }) {
  return (
    <div className="flex flex-col items-start gap-[0.5em] rounded-lg border border-dashed border-site-border p-[1.25em]">
      <p className="text-site-muted">No encontramos productos con esa búsqueda.</p>
      <button type="button" onClick={onReset} className="text-[0.875em] font-semibold text-site-primary underline-offset-4 hover:underline">
        Ver todos los productos
      </button>
    </div>
  );
}
