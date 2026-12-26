"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useIsClient } from "@/components/panel/PanelProvider";
import { Modal } from "@/components/ui/Modal";
import { practiceLabels } from "@/lib/catalog";
import { cn } from "@/lib/cn";
import { formatPrice, whatsappUrl } from "@/lib/format";
import { homePage, menuPages, productsForPage, sectionsForPage } from "@/lib/site";
import { loadDraft, loadPublished } from "@/lib/storage";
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
} from "./Wall";

/**
 * Página publicada del comercio (hubanti.co/<slug>).
 * Sin backend: muestra la última versión publicada desde este navegador; si no existe,
 * el borrador como vista previa; y si tampoco, los datos de ejemplo del servidor.
 */
export function PublicSite({ slug, pageKey, fallback }: { slug: string; pageKey?: string; fallback: Site | null }) {
  const isClient = useIsClient();
  const resolved = useMemo(() => {
    if (!isClient) return { site: fallback, preview: false };
    const published = loadPublished();
    if (published?.slug === slug) return { site: published, preview: false };
    const draft = loadDraft();
    if (draft?.slug === slug) return { site: draft, preview: true };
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
  const pages = menuPages(site);
  const page: SitePage =
    (site.siteType === "web" && site.pages.find((candidate) => pageSlug(candidate) === pageKey)) || homePage(site);
  const sections = sectionsForPage(site, page).filter((section) => section.visible);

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
        <WallProfile site={site} />
        {site.siteType === "web" && pages.length > 1 && (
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
          />
        )}
        {sections.map((section) => (
          <PublicSection key={section.id} site={site} page={page} section={section} onOpenProduct={setOpenProduct} />
        ))}
        {sections.length === 0 && (
          <p className="rounded-xl border border-dashed border-site-border p-[2em] text-center text-site-muted">
            Esta página todavía no tiene contenido.
          </p>
        )}
        <footer className="flex flex-col items-center gap-2 py-[2em] text-[0.75em] text-site-muted">
          <span>Página creada con</span>
          <Link href="/" aria-label="Hubanti">
            <Image src="/brand/logo-hubanti.png" alt="Hubanti" width={1266} height={304} className="h-5 w-auto" />
          </Link>
        </footer>
      </div>

      {site.contact.floatingWhatsapp && site.contact.whatsapp && (
        <a
          href={whatsappUrl(site.contact.whatsapp, site.contact.autoMessage)}
          target="_blank"
          rel="noreferrer"
          className="fixed right-4 bottom-4 z-40 inline-flex items-center gap-2 rounded-full bg-[#1f8f4e] px-4 py-3 text-sm font-semibold text-white shadow-lg transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f8f4e] sm:right-6 sm:bottom-6"
        >
          <WhatsAppGlyph />
          WhatsApp
        </a>
      )}

      <ProductDialog site={site} product={openProduct} onClose={() => setOpenProduct(null)} />
    </WallTheme>
  );
}

function PublicSection({
  site,
  page,
  section,
  onOpenProduct,
}: {
  site: Site;
  page: SitePage;
  section: Section;
  onOpenProduct: (product: Product) => void;
}) {
  if (section.type === "productos") {
    const products = productsForPage(site, page);
    return (
      <SectionCard title={section.title}>
        {products.length === 0 ? (
          <p className="text-site-muted">Pronto verás nuestros productos aquí.</p>
        ) : (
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
                      <button type="button" onClick={() => onOpenProduct(product)} className={siteButton}>
                        Ver
                      </button>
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
        )}
        {site.siteType === "web" && page.starter === "inicio" && site.products.length > products.length && (
          <Link href={`/${site.slug}?pagina=tienda`} className="self-start text-[0.875em] font-semibold text-site-primary underline-offset-4 hover:underline">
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
      {section.type === "contacto" && <ContactContent site={site} />}
      {!["historia", "practicas", "contacto"].includes(section.type) && <ExtraContent section={section} />}
    </SectionCard>
  );
}

function ProductDialog({ site, product, onClose }: { site: Site; product: Product | null; onClose: () => void }) {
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
          {site.productsSettings.whatsappButton && site.contact.whatsapp && (
            <a
              href={whatsappUrl(site.contact.whatsapp, `${site.contact.autoMessage}: ${product.name}`)}
              target="_blank"
              rel="noreferrer"
              className={cn(siteButton, "self-start")}
            >
              Pedir por WhatsApp
            </a>
          )}
        </div>
      )}
    </Modal>
  );
}

function WhatsAppGlyph() {
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.4.8 3.2.7.5-.1 1.5-.6 1.8-1.2.2-.6.2-1.1.1-1.2l-.4-.2Z" />
    </svg>
  );
}
