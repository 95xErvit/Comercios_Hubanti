"use client";

import { useId, useMemo, useState } from "react";
import { PRODUCT_SORTS, type ProductSort } from "@/lib/catalog";
import { cn } from "@/lib/cn";
import { filterProducts } from "@/lib/site";
import type { Product, Site } from "@/lib/types";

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

      {categories.length > 0 && (
        <div role="group" aria-label="Categorías" className="flex gap-[0.5em] overflow-x-auto pb-[0.25em] [scrollbar-width:thin]">
          {[{ id: "", name: "Todas" }, ...categories].map((category) => {
            const active = catalog.categoryId === category.id;
            return (
              <button
                key={category.id || "todas"}
                type="button"
                aria-pressed={active}
                onClick={() => catalog.setCategoryId(category.id)}
                className={cn(
                  "inline-flex shrink-0 items-center rounded-full border px-[0.875em] py-[0.5em] text-[0.875em] font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-site-primary",
                  active
                    ? "border-site-primary bg-site-primary text-site-on-primary"
                    : "border-site-border bg-site-surface text-site-text hover:bg-site-soft",
                )}
              >
                {category.name}
              </button>
            );
          })}
        </div>
      )}

      <p aria-live="polite" className="text-[0.8em] text-site-muted">
        {catalog.filtered.length === catalog.total
          ? `${catalog.total} ${catalog.total === 1 ? "producto" : "productos"}`
          : `${catalog.filtered.length} de ${catalog.total} productos`}
      </p>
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
