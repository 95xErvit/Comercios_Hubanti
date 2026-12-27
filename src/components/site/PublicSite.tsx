"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useIsClient } from "@/components/panel/PanelProvider";
import { Modal } from "@/components/ui/Modal";
import { practiceLabels } from "@/lib/catalog";
import { cn } from "@/lib/cn";
import { formatPrice, whatsappUrl } from "@/lib/format";
import { homePage, isMultiPage, menuPages, productsForPage, productsPage, sectionHasContent, sectionsForPage, showsWhatsapp, usesCart } from "@/lib/site";
import { loadDraftBySlug, loadPublished } from "@/lib/storage";
import type { Product, Section, Site, SitePage } from "@/lib/types";
import {
  ContactContent,
  ExtraContent,
  PracticesContent,
  ProductsLayout,
  ProductTile,
  SectionCard,
  ServiceRow,
  SiteTag,
  StoryContent,
  WallProfile,
  WallTabs,
  WallTheme,
  siteButton,
  siteButtonOutline,
} from "./Wall";
import { CartButton, CartDialog, Glyph, useCart } from "./Cart";
import { CatalogEmpty, CatalogToolbar, useCatalog } from "./Catalog";
import { SiteFooter } from "./SiteFooter";

/**
 * Página publicada del comercio (hubanti.co/<slug>).
 * Sin backend: muestra la última versión publicada desde este navegador; si no existe,
 * el borrador como vista previa; y si tampoco, los datos de ejemplo del servidor.
 */
export function PublicSite({ slug, pageKey, fallback }: { slug: string; pageKey?: string; fallback: Site | null }) {
  const isClient = useIsClient();
  const resolved = useMemo(() => {
    if (!isClient) return { site: fallback, preview: false };
    const published = loadPublished(slug);
    if (published) return { site: published, preview: false };
    const draft = loadDraftBySlug(slug);
    if (draft) return { site: draft, preview: true };
    return { site: fallback, preview: false };
  }, [isClient, slug, fallback]);

  if (!resolved.site) {
    if (!isClient) return null;
    return (
      <main className="mx-auto flex min-h-screen max-w-xl flex-col items-start justify-center gap-4 px-6">
        <h1 className="font-titulo text-3xl font-semibold">Esta página aún no existe</h1>
        <p className="text-gris-700">Revisa la dirección o vuelve más tarde.</p>
        <Link href="/" className="font-medium text-verde underline">
          Ir a Hubanti
        </Link>
      </main>
    );
  }

  return <SiteBody site={resolved.site} pageKey={pageKey} preview={resolved.preview} />;
}

function pageSlug(page: SitePage) {
  return page.starter === "inicio" ? "" : page.id.replace(/^page-/, "");
}

function SiteBody({ site, pageKey, preview }: { site: Site; pageKey?: string; preview: boolean }) {
  const [openProduct, setOpenProduct] = useState<Product | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const cart = useCart(site);
  const multiPage = isMultiPage(site);
  // Carrito solo en la tienda con el carrito activado; si no, los pedidos van por WhatsApp.
  const tienda = usesCart(site);
  const whatsapp = showsWhatsapp(site);
  const pages = menuPages(site);
  const page: SitePage =
    (multiPage && site.pages.find((candidate) => pageSlug(candidate) === pageKey)) || homePage(site);
  const sections = sectionsForPage(site, page).filter((section) => section.visible && sectionHasContent(section));
  // "Contacto" muestra los datos que se editan en el pie de página.
  const contactPage = multiPage && page.starter === "contacto";

  return (
    <WallTheme site={site} className="min-h-screen bg-site-background">
      {preview && (
        <p className="bg-gris-900 px-4 py-2 text-center text-sm text-white">
          Vista previa: tu página aún está en borrador y solo tú la ves.{" "}
          <Link href="/admin/publicar" className="font-semibold underline">
            Publicarla
          </Link>
        </p>
      )}
      <div className="mx-auto flex max-w-[1000px] flex-col gap-[1em] px-[0.75em] py-[1em] sm:px-[1.5em] sm:py-[1.5em]">
        <WallProfile site={site} whatsapp={whatsapp} />
        {multiPage && (pages.length > 1 || tienda) && (
          <WallTabs
            pages={pages}
            activeId={page.id}
            renderTab={(tab, active, className) => (
              <Link
                key={tab.id}
                href={pageSlug(tab) ? `/${site.slug}?pagina=${pageSlug(tab)}` : `/${site.slug}`}
                aria-current={active ? "page" : undefined}
                className={className}
              >
                {tab.name}
              </Link>
            )}
            action={tienda ? <CartButton count={cart.count} onClick={() => setCartOpen(true)} /> : undefined}
          />
        )}
        {contactPage && (
          <SectionCard title="Contacto">
            <ContactContent site={site} whatsapp={whatsapp} />
          </SectionCard>
        )}
        {sections.map((section) => (
          <PublicSection
            key={section.id}
            site={site}
            page={page}
            section={section}
            onOpenProduct={setOpenProduct}
            store={tienda ? { has: cart.has, add: cart.add } : undefined}
          />
        ))}
        {sections.length === 0 && !contactPage && (
          <p className="rounded-xl border border-dashed border-site-border p-[2em] text-center text-site-muted">
            Esta página todavía no tiene contenido.
          </p>
        )}
      </div>
      <SiteFooter
        site={site}
        hrefForPage={(target) => (pageSlug(target) ? `/${site.slug}?pagina=${pageSlug(target)}` : `/${site.slug}`)}
      />

      {site.contact.floatingWhatsapp && whatsapp && (
        <a
          href={whatsappUrl(site.contact.whatsapp, site.contact.autoMessage)}
          target="_blank"
          rel="noreferrer"
          className="fixed right-4 bottom-4 z-40 inline-flex items-center gap-2 rounded-full bg-whatsapp px-4 py-3 text-sm font-semibold text-white shadow-lg transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-whatsapp sm:right-6 sm:bottom-6"
        >
          <WhatsAppGlyph />
          WhatsApp
        </a>
      )}

      <ProductDialog
        site={site}
        product={openProduct}
        onClose={() => setOpenProduct(null)}
        whatsapp={whatsapp}
        onAddToCart={
          tienda
            ? (product) => {
                cart.add(product);
                setOpenProduct(null);
                setCartOpen(true);
              }
            : undefined
        }
      />
      {tienda && <CartDialog site={site} cart={cart} open={cartOpen} onClose={() => setCartOpen(false)} />}
    </WallTheme>
  );
}

/** Lo que necesitan las tarjetas de la tienda para "Agregar al carrito". */
interface StoreActions {
  has: (id: string) => boolean;
  add: (product: Product) => void;
}

function PublicSection({
  site,
  page,
  section,
  onOpenProduct,
  store,
}: {
  site: Site;
  page: SitePage;
  section: Section;
  onOpenProduct: (product: Product) => void;
  store?: StoreActions;
}) {
  if (section.type === "productos") {
    const products = productsForPage(site, page);
    const catalogPage = isMultiPage(site) && page.starter === "productos";
    const allProducts = productsPage(site);
    return (
      <SectionCard title={section.title}>
        {products.length === 0 ? (
          <p className="text-site-muted">Pronto verás nuestros productos aquí.</p>
        ) : catalogPage ? (
          <PublicCatalog site={site} products={products} onOpenProduct={onOpenProduct} store={store} />
        ) : (
          <PublicProducts site={site} products={products} onOpenProduct={onOpenProduct} store={store} />
        )}
        {page.starter === "inicio" && allProducts && visibleCount(site) > products.length && (
          <Link
            href={`/${site.slug}?pagina=${pageSlug(allProducts)}`}
            className="self-start text-[0.875em] font-semibold text-site-primary underline-offset-4 hover:underline"
          >
            Ver todos los productos
          </Link>
        )}
      </SectionCard>
    );
  }
  return (
    <SectionCard title={section.title}>
      {section.type === "historia" && <StoryContent section={section} />}
      {section.type === "practicas" && <PracticesContent site={site} />}
      {!["historia", "practicas", "contacto"].includes(section.type) && <ExtraContent section={section} />}
    </SectionCard>
  );
}

const visibleCount = (site: Site) => site.products.filter((product) => product.visible).length;

/** Pestaña Productos: buscador, orden y categorías (tienda). */
function PublicCatalog({
  site,
  products,
  onOpenProduct,
  store,
}: {
  site: Site;
  products: Product[];
  onOpenProduct: (product: Product) => void;
  store?: StoreActions;
}) {
  const catalog = useCatalog(site, products);
  return (
    <>
      <CatalogToolbar site={site} catalog={catalog} />
      {catalog.filtered.length === 0 ? (
        <CatalogEmpty
          onReset={() => {
            catalog.setQuery("");
            catalog.setCategoryId("");
          }}
        />
      ) : (
        <PublicProducts site={site} products={catalog.filtered} onOpenProduct={onOpenProduct} store={store} />
      )}
    </>
  );
}

function PublicProducts({
  site,
  products,
  onOpenProduct,
  store,
}: {
  site: Site;
  products: Product[];
  onOpenProduct: (product: Product) => void;
  store?: StoreActions;
}) {
  if (store && site.template !== "servicios") return <StoreGrid site={site} products={products} onOpenProduct={onOpenProduct} store={store} />;
  return (
    <ProductsLayout
      site={site}
      items={products.map((product) => ({
        product,
        node:
          site.template === "servicios" ? (
            <ServiceRow
              site={site}
              product={product}
              action={
                store ? (
                  <AddToCart product={product} store={store} compact />
                ) : (
                  <button type="button" onClick={() => onOpenProduct(product)} className={siteButton}>
                    Ver
                  </button>
                )
              }
            />
          ) : (
            <button
              type="button"
              onClick={() => onOpenProduct(product)}
              aria-label={`${product.name}, ${formatPrice(product.price)}`}
              className="group block size-full rounded-lg text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-site-primary"
            >
              <ProductTile site={site} product={product}>
                <span className="absolute inset-0 bg-black/0 transition-colors group-hover:bg-black/5" />
              </ProductTile>
            </button>
          ),
      }))}
    />
  );
}

/** 6.3: cuadrícula de la tienda con nombre, precio y "Agregar al carrito" en cada producto. */
function StoreGrid({ site, products, onOpenProduct, store }: { site: Site; products: Product[]; onOpenProduct: (product: Product) => void; store: StoreActions }) {
  return (
    <ul className="grid grid-cols-2 gap-[1em] @3xl:grid-cols-3">
      {products.map((product) => (
        <li key={product.id} className="flex flex-col gap-[0.5em]">
          <button
            type="button"
            onClick={() => onOpenProduct(product)}
            aria-label={`Ver ${product.name}`}
            className="group relative block aspect-[4/3] overflow-hidden rounded-lg bg-site-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-site-primary"
          >
            {product.photos[0] && (
              // eslint-disable-next-line @next/next/no-img-element -- imagen local del comercio (data URL)
              <img src={product.photos[0]} alt="" className="absolute inset-0 size-full object-cover transition-transform duration-500 group-hover:scale-105" />
            )}
            <span className="absolute inset-0 bg-black/0 transition-colors group-hover:bg-black/5" />
          </button>
          <p className="text-[0.95em] leading-snug font-semibold">{product.name}</p>
          {site.productsSettings.showPrices && <p className="text-[0.875em] text-site-muted">{formatPrice(product.price)}</p>}
          <AddToCart product={product} store={store} />
        </li>
      ))}
    </ul>
  );
}

function AddToCart({ product, store, compact }: { product: Product; store: StoreActions; compact?: boolean }) {
  const added = store.has(product.id);
  if (product.stock === 0) {
    return (
      <span className={cn(siteButtonOutline, "mt-auto cursor-not-allowed opacity-60", !compact && "w-full")}>Agotado</span>
    );
  }
  return (
    <button
      type="button"
      onClick={() => store.add(product)}
      aria-label={added ? `${product.name} agregado. Agregar otro` : `Agregar ${product.name} al carrito`}
      className={cn(siteButton, "mt-auto", !compact && "w-full")}
    >
      {added ? (
        <>
          <span key="agregado" className="animar-toast inline-flex items-center gap-[0.4em]">
            Agregado
            <Glyph name="check" />
          </span>
        </>
      ) : (
        <>
          <Glyph name="shopping-cart" />
          {compact ? "Agregar" : "Agregar al carrito"}
        </>
      )}
    </button>
  );
}

function ProductDialog({
  site,
  product,
  onClose,
  onAddToCart,
  whatsapp,
}: {
  site: Site;
  product: Product | null;
  onClose: () => void;
  whatsapp: boolean;
  /** Solo en la tienda. */
  onAddToCart?: (product: Product) => void;
}) {
  const category = product?.categoryId ? site.categories.find((item) => item.id === product.categoryId) : undefined;
  return (
    <Modal open={product !== null} onClose={onClose} title={product?.name ?? ""} className="max-w-[520px]">
      {product && (
        <div className={cn("flex flex-col gap-4")}>
          <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-site-soft">
            {product.photos[0] && (
              // eslint-disable-next-line @next/next/no-img-element -- imagen local del comercio (data URL)
              <img src={product.photos[0]} alt="" className="absolute inset-0 size-full object-cover" />
            )}
          </div>
          {category && <p className="text-xs font-semibold tracking-wide text-gris-700 uppercase">{category.name}</p>}
          {site.productsSettings.showPrices && <p className="text-xl font-semibold">{formatPrice(product.price)}</p>}
          {product.description && <p className="text-gris-700">{product.description}</p>}
          {product.practiceIds.length > 0 && (
            <ul className="flex flex-wrap gap-2">
              {practiceLabels(product.practiceIds).map((label) => (
                <li key={label}>
                  <SiteTag>{label}</SiteTag>
                </li>
              ))}
            </ul>
          )}
          <div className="flex flex-wrap gap-3">
            {onAddToCart && (
              <button type="button" onClick={() => onAddToCart(product)} disabled={product.stock === 0} className={cn(siteButton, "disabled:opacity-50")}>
                <CartGlyph />
                {product.stock === 0 ? "Agotado" : "Agregar al carrito"}
              </button>
            )}
            {site.productsSettings.whatsappButton && whatsapp && (
              <a
                href={whatsappUrl(site.contact.whatsapp, `${site.contact.autoMessage}: ${product.name}`)}
                target="_blank"
                rel="noreferrer"
                className={onAddToCart ? siteButtonOutline : siteButton}
              >
                Pedir por WhatsApp
              </a>
            )}
          </div>
        </div>
      )}
    </Modal>
  );
}

function CartGlyph() {
  return (
    <span
      aria-hidden="true"
      className="icono size-[1.15em]"
      style={{ maskImage: "url(/icons/shopping-cart.svg)", WebkitMaskImage: "url(/icons/shopping-cart.svg)" }}
    />
  );
}

function WhatsAppGlyph() {
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.4.8 3.2.7.5-.1 1.5-.6 1.8-1.2.2-.6.2-1.1.1-1.2l-.4-.2Z" />
    </svg>
  );
}
