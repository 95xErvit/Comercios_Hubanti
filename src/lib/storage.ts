import { NO_COMMERCE, SAMPLE_SITE, STORE_COMMERCE, sampleAccount, siteSlug } from "@/data/sample-site";
import { emptySectionData } from "@/lib/site";
import { getPlan, planForSite } from "@/lib/catalog";
import { isLayoutFor } from "@/lib/layouts";
import type { Account, ContactSettings, Section, SitePage, SocialLink, Site } from "@/lib/types";

/**
 * Persistencia temporal en el navegador (localStorage) mientras no exista el backend:
 * - cuenta: el plan y los borradores de cada sitio (landing, web, tienda).
 * - publicados: la última versión publicada de cada sitio, por dirección (la que ven los clientes).
 */

const ACCOUNT_KEY = "hubanti:comercio:cuenta";
const PUBLISHED_KEY = "hubanti:comercio:publicados";
const FLAGS_KEY = "hubanti:comercio:avisos";
/** Versiones anteriores guardaban un solo sitio. */
const LEGACY_DRAFT_KEY = "hubanti:comercio:borrador";

function read<T>(key: string): T | null {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function write(key: string, value: unknown): boolean {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    // Cuota llena o modo privado: el cambio sigue en memoria.
    return false;
  }
}

/** Contacto de versiones anteriores: Instagram y Facebook eran campos sueltos. */
type LegacyContact = ContactSettings & { instagram?: string; facebook?: string };

function legacySocials(contact: LegacyContact): SocialLink[] {
  const socials: SocialLink[] = [];
  const instagram = contact.instagram?.trim().replace(/^@/, "");
  if (instagram) {
    socials.push({
      id: "red-instagram",
      network: "instagram",
      url: instagram.includes("instagram.com") ? withProtocol(instagram) : `https://instagram.com/${instagram}`,
    });
  }
  const facebook = contact.facebook?.trim();
  if (facebook) socials.push({ id: "red-facebook", network: "facebook", url: withProtocol(facebook) });
  return socials;
}

const withProtocol = (url: string) => (/^https?:\/\//.test(url) ? url : `https://${url}`);

/** La pestaña "Tienda" de versiones anteriores ahora se llama "Productos". */
function renamePage(page: SitePage): SitePage {
  if ((page.starter as string) !== "tienda") return page;
  return { ...page, id: page.id === "page-tienda" ? "page-productos" : page.id, starter: "productos", name: page.name === "Tienda" ? "Productos" : page.name };
}

/** Secciones de versiones anteriores: no tenían contenido propio (reseñas, preguntas, equipo…). */
function withData(section: Section): Section {
  const defaults = emptySectionData(section.type);
  return { ...section, data: { ...defaults, ...section.data } };
}

/**
 * Completa campos nuevos en borradores guardados con versiones anteriores.
 * La sección "Contacto y WhatsApp" ahora vive en el pie de página.
 */
function normalize(site: Site | null): Site | null {
  if (!site) return null;
  const { instagram: _instagram, facebook: _facebook, ...contact } = site.contact as LegacyContact;
  void _instagram;
  void _facebook;
  return {
    ...site,
    // Una disposición desconocida o de otro tipo de sitio se descarta: se usa la equivalente de `template`.
    layoutId: isLayoutFor(site.layoutId, site.siteType) ? site.layoutId : undefined,
    style: { ...SAMPLE_SITE.style, ...site.style },
    contact: { ...SAMPLE_SITE.contact, ...contact, socials: contact.socials ?? legacySocials(site.contact) },
    footer: { ...SAMPLE_SITE.footer, ...site.footer },
    categories: site.categories ?? [],
    commerce: { ...(site.siteType === "tienda" ? STORE_COMMERCE : NO_COMMERCE), ...site.commerce },
    products: site.products.map((product) => ({ ...product, categoryId: product.categoryId ?? "" })),
    pages: site.pages.map(renamePage),
    // La landing ya no muestra productos.
    sections: site.sections
      .filter((section) => section.type !== "contacto" && (site.siteType !== "landing" || section.type !== "productos"))
      .map((section) => withData(section.pageId === "page-tienda" ? { ...section, pageId: "page-productos" } : section)),
  };
}

/** Cuenta a partir del único sitio que guardaban las versiones anteriores. */
function accountFromLegacy(draft: Site): Account {
  // Antes Semilla podía tener web completa: la cuenta pasa al primer plan que la incluye.
  const plan = getPlan(draft.plan).sites.includes(draft.siteType) ? draft.plan : planForSite(draft.siteType).id;
  const legacy: Site = { ...draft, plan, id: `site-${draft.siteType}`, slug: siteSlug(draft.slug, draft.siteType) };
  const sites = sampleAccount(plan).sites.map((site) => (site.siteType === draft.siteType ? legacy : site));
  return { plan, activeSiteId: legacy.id, sites };
}

export function loadAccount(): Account | null {
  const account = read<Account>(ACCOUNT_KEY);
  if (account?.sites?.length) {
    // Los sitios que el plan ya no incluye se conservan como borrador (en "Mis sitios" se ven bloqueados).
    const sites = account.sites.map((site) => normalize(site)).filter((site): site is Site => site !== null);
    const allowed = getPlan(account.plan).sites;
    const active = sites.find((site) => site.id === account.activeSiteId);
    const activeSiteId = active && allowed.includes(active.siteType) ? active.id : (sites.find((site) => allowed.includes(site.siteType)) ?? sites[0]).id;
    return { ...account, sites, activeSiteId };
  }
  const legacy = normalize(read<Site>(LEGACY_DRAFT_KEY));
  return legacy ? accountFromLegacy(legacy) : null;
}

export const saveAccount = (account: Account) => write(ACCOUNT_KEY, account);

/** Borrador de un sitio por su dirección (vista previa de lo no publicado). */
export function loadDraftBySlug(slug: string): Site | null {
  return loadAccount()?.sites.find((site) => site.slug === slug) ?? null;
}

export function loadPublished(slug: string): Site | null {
  return normalize(read<Record<string, Site>>(PUBLISHED_KEY)?.[slug] ?? null);
}

export function savePublished(site: Site): boolean {
  return write(PUBLISHED_KEY, { ...read<Record<string, Site>>(PUBLISHED_KEY), [site.slug]: site });
}

/** Avisos que el comercio ya cerró y pasos que ya revisó. */
export interface PanelFlags {
  dismissed: string[];
  practicesReviewed: boolean;
}

export function loadFlags(): PanelFlags {
  return read<PanelFlags>(FLAGS_KEY) ?? { dismissed: [], practicesReviewed: false };
}

export const saveFlags = (flags: PanelFlags) => write(FLAGS_KEY, flags);
