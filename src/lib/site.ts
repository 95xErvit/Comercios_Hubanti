import { getCategory, getExtraSection, getPlan, getSiteKind, PAGE_STARTERS, type ProductSort } from "@/lib/catalog";
import type { CommerceSettings, ExtraSectionType, PageStarter, Product, ProductCategory, Section, SectionData, Site, SitePage } from "@/lib/types";

/** Id corto y único para elementos nuevos. */
export function newId(prefix: string): string {
  return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
}

export function slugify(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function pageAddress(site: Site): string {
  return `hubanti.co/${site.slug}`;
}

/** "Alimentos y bienestar · Bogotá · Responde en WhatsApp" */
export function profileLine(site: Site): string {
  const parts = [getCategory(site.profile.categoryId).name, site.profile.city];
  if (site.contact.whatsapp || site.profile.whatsapp) parts.push("Responde en WhatsApp");
  return parts.filter(Boolean).join(" · ");
}

/** Web y tienda tienen varias páginas (pestañas); la landing, una sola. */
export function isMultiPage(site: Site): boolean {
  return site.siteType !== "landing";
}

/** La landing no tiene productos: solo web y tienda los muestran. */
export function hasProducts(site: Site): boolean {
  return site.siteType !== "landing";
}

/** "Mi landing", "Mi web" o "Mi tienda". */
export function siteName(site: Site): string {
  return getSiteKind(site.siteType).mine;
}

/** Nombre del sitio en "Mis sitios": el que eligió el comercio o "Mi landing", "Mi web"… */
export function siteLabel(site: Site): string {
  return site.label?.trim() || siteName(site);
}

/** Migas de pan comunes de las pantallas del editor. */
export function siteCrumbs(site: Site): { label: string; href?: string }[] {
  return [
    { label: "Editor de web", href: "/admin/sitios" },
    { label: siteName(site), href: "/admin/editor" },
  ];
}

export function homePage(site: Site): SitePage {
  return site.pages.find((page) => page.starter === "inicio") ?? site.pages[0];
}

export function menuPages(site: Site): SitePage[] {
  return site.pages.filter((page) => page.showInMenu);
}

/** Productos que el cliente ve (los ocultos solo aparecen en el editor). */
export function visibleProducts(site: Site): Product[] {
  return site.products.filter((product) => product.visible);
}

export function findSection(site: Site, type: Section["type"]): Section | undefined {
  return site.sections.find((section) => section.type === type);
}

/**
 * Secciones que se muestran en una página.
 * - Landing: todas las secciones en una sola página ("las pestañas se unen").
 * - Web y tienda: Inicio muestra sus secciones; Productos e Historia reutilizan
 *   las secciones principales; las páginas nuevas muestran lo que se les agregue.
 */
export function sectionsForPage(site: Site, page: SitePage): Section[] {
  if (site.siteType === "landing") {
    const home = homePage(site);
    return site.sections.filter((section) => section.type !== "productos").sort((a, b) => Number(a.pageId !== home.id) - Number(b.pageId !== home.id));
  }
  const own = site.sections.filter((section) => section.pageId === page.id);
  const reuse = (type: Section["type"]) => {
    const section = findSection(site, type);
    return section && section.pageId !== page.id ? [section] : [];
  };
  switch (page.starter) {
    case "productos":
      return [...reuse("productos"), ...own];
    case "historia":
      return [...reuse("historia"), ...reuse("practicas"), ...own];
    case "contacto":
      return [...reuse("contacto"), ...own];
    default:
      return own;
  }
}

/** Cuántos productos muestra la sección según la página donde aparece. */
export function productsForPage(site: Site, page: SitePage): Product[] {
  const products = visibleProducts(site);
  if (!hasProducts(site)) return [];
  if (page.starter === "inicio") return products.slice(0, site.productsSettings.homeCount);
  return products;
}

/** Página de catálogo (Productos) de una web o tienda. */
export function productsPage(site: Site): SitePage | undefined {
  return isMultiPage(site) ? site.pages.find((page) => page.starter === "productos") : undefined;
}

/** Busca (sin tildes), filtra por categoría y ordena los productos del catálogo publicado. */
export function filterProducts(
  products: Product[],
  { query, sort, categoryId }: { query: string; sort: ProductSort; categoryId: string },
): Product[] {
  const plain = (text: string) => text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const needle = plain(query.trim());
  const found = products.filter(
    (product) =>
      (!categoryId || product.categoryId === categoryId) &&
      (!needle || plain(`${product.name} ${product.description}`).includes(needle)),
  );
  const byName = (a: Product, b: Product) => a.name.localeCompare(b.name, "es");
  const sorters: Record<ProductSort, (a: Product, b: Product) => number> = {
    destacados: (a, b) => Number(b.featured) - Number(a.featured),
    "menor-precio": (a, b) => a.price - b.price || byName(a, b),
    "mayor-precio": (a, b) => b.price - a.price || byName(a, b),
    "a-z": byName,
    "z-a": (a, b) => byName(b, a),
  };
  return [...found].sort(sorters[sort]);
}

export function createCategory(name: string): ProductCategory {
  return { id: newId("cat"), name: name.trim() };
}

/** Contenido vacío de cada tipo de sección (lo que se llena en su ventana "Editar"). */
export function emptySectionData(type: Section["type"]): SectionData {
  switch (type) {
    case "historia":
      return {
        mission: { text: "", image: "", visible: true },
        vision: { text: "", image: "", visible: true },
        values: { items: [], visible: true },
      };
    case "resenas":
      return { reviews: [] };
    case "preguntas":
      return { faqs: [] };
    case "ubicacion":
      return { location: { mode: "fisico", address: "", city: "", schedule: "", zones: [] } };
    case "aliados":
      return { allies: [] };
    case "equipo":
      return { team: [] };
    default:
      return {};
  }
}

export function createExtraSection(type: ExtraSectionType, pageId: string, site?: Site): Section {
  const option = getExtraSection(type);
  const data = emptySectionData(type);
  // La ubicación empieza con la dirección y el horario del contacto.
  if (type === "ubicacion" && site && data.location) {
    data.location = { ...data.location, address: site.contact.address, city: site.profile.city, schedule: site.contact.schedule };
  }
  return {
    id: newId("sec"),
    type,
    pageId,
    visible: true,
    title: option.name,
    body: "",
    image: "",
    data,
  };
}

/** La sección tiene algo que mostrar a los clientes (las vacías no se publican). */
export function sectionHasContent(section: Section): boolean {
  const data = section.data ?? {};
  switch (section.type) {
    case "resenas":
      return (data.reviews ?? []).some((review) => review.visible);
    case "preguntas":
      return (data.faqs ?? []).some((faq) => faq.question.trim());
    case "aliados":
      return (data.allies ?? []).length > 0;
    case "equipo":
      return (data.team ?? []).length > 0;
    case "ubicacion":
      return Boolean(data.location && (data.location.address.trim() || data.location.zones.length));
    case "texto":
      return Boolean(section.body.trim());
    default:
      return true;
  }
}

/** La tienda con carrito usa el carrito para vender; ahí el comercio puede quitar el botón de WhatsApp. */
export function usesCart(site: Site): boolean {
  return site.siteType === "tienda" && site.commerce.cart;
}

/** Si el sitio muestra los botones de WhatsApp (perfil, contacto, flotante y producto). */
export function showsWhatsapp(site: Site): boolean {
  return Boolean(site.contact.whatsapp) && (!usesCart(site) || site.commerce.whatsappButton);
}

/** Envío del pedido: gratis desde cierto valor; si no, el costo fijo. */
export function shippingFor(commerce: CommerceSettings, subtotal: number): number {
  if (subtotal === 0) return 0;
  if (commerce.freeShippingFrom > 0 && subtotal >= commerce.freeShippingFrom) return 0;
  return commerce.shippingCost;
}

export function createPage(name: string, starter: PageStarter, showInMenu: boolean): SitePage {
  const fallback = PAGE_STARTERS.find((option) => option.id === starter)?.name ?? "Página";
  return { id: newId("page"), name: name.trim() || fallback, starter, showInMenu };
}

export function emptyProduct(): Product {
  return {
    id: newId("prod"),
    name: "",
    price: 0,
    stock: 0,
    description: "",
    practiceIds: [],
    featured: false,
    visible: true,
    photos: [],
    categoryId: "",
  };
}

/** Límite de productos del sitio: la landing no tiene; web y tienda, el límite del plan. */
export function productLimit(site: Site): number | null {
  return hasProducts(site) ? getPlan(site.plan).productLimit : 0;
}

export function productLimitLabel(site: Site): string {
  const limit = productLimit(site);
  const count = site.products.length;
  return limit ? `${count} / ${limit}` : `${count}`;
}

/* ---------- Listas de verificación ---------- */

export interface CheckItem {
  id: string;
  label: string;
  done: boolean;
}

const productsWithPrice = (site: Site) => site.products.filter((p) => p.visible && p.price > 0).length;

/** "Antes de publicar" (columna derecha del editor). */
export function prePublishChecklist(site: Site): CheckItem[] {
  const story = findSection(site, "historia");
  return [
    {
      id: "logo",
      label: "Logo y portada",
      done: Boolean(site.profile.logoImage || site.profile.coverImage) || site.profile.name.trim() !== "",
    },
    { id: "historia", label: "Historia", done: Boolean(story && story.body.trim()) },
    { id: "productos", label: "3 productos o más", done: productsWithPrice(site) >= 3 },
    { id: "whatsapp", label: "WhatsApp", done: site.contact.whatsappVerified },
  ].filter((item) => item.id !== "productos" || hasProducts(site));
}

/** Pasos de "Revisa antes de publicar". */
export function publishChecklist(site: Site): CheckItem[] {
  return [
    { id: "logo", label: "Logo y colores", done: site.profile.name.trim() !== "" },
    { id: "productos", label: "3 productos con foto y precio", done: productsWithPrice(site) >= 3 },
    { id: "practicas", label: "Prácticas declaradas", done: site.practiceIds.length > 0 },
    { id: "whatsapp", label: "WhatsApp de contacto verificado", done: site.contact.whatsappVerified },
  ].filter((item) => item.id !== "productos" || hasProducts(site));
}

/** "Próximos pasos para publicar" del inicio del panel. */
export function nextSteps(site: Site, practicesReviewed: boolean): CheckItem[] {
  return [
    { id: "plantilla", label: "Elegiste la disposición de tu sitio", done: true },
    { id: "logo", label: "Sube tu logo y elige tus colores", done: true },
    { id: "productos", label: "Agrega al menos 3 productos", done: productsWithPrice(site) >= 3 },
    { id: "practicas", label: "Revisa tus prácticas declaradas", done: practicesReviewed || site.practiceIds.length > 0 },
    { id: "publicar", label: "Publica tu página", done: site.status === "publicado" },
  ].filter((item) => item.id !== "productos" || hasProducts(site));
}
