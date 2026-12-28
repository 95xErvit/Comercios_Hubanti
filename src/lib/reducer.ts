import { ownerOf } from "@/lib/account";
import { legacyTemplateOf } from "@/lib/layouts";
import { DEFAULT_CUSTOM_COLORS } from "@/lib/theme";
import type {
  Account,
  CommerceSettings,
  CustomColors,
  ContactSettings,
  FooterSettings,
  LayoutId,
  Owner,
  PracticesSettings,
  Product,
  Profile,
  ProductCategory,
  ProductsSettings,
  PlanId,
  Section,
  SectionData,
  Site,
  SitePage,
  SiteStyle,
  TemplateId,
} from "@/lib/types";

/** Acciones del editor del comercio. Todas devuelven un sitio nuevo (inmutable). */
export type SiteAction =
  | { type: "reemplazar"; site: Site }
  | { type: "perfil"; patch: Partial<Profile> }
  | { type: "practicas"; practiceIds: string[]; patch?: Partial<PracticesSettings> }
  | { type: "contacto"; patch: Partial<ContactSettings> }
  | { type: "ajustes-productos"; patch: Partial<ProductsSettings> }
  | { type: "estilo"; patch: Partial<SiteStyle> }
  | { type: "colores"; patch: Partial<CustomColors> }
  | { type: "plantilla"; template: TemplateId }
  /** Disposición elegida; `template` se ajusta a la más parecida para poder volver a la versión anterior. */
  | { type: "disposicion"; layoutId: LayoutId }
  | { type: "seccion"; id: string; patch: Partial<Section> }
  | { type: "datos-seccion"; id: string; data: Partial<SectionData> }
  /** Nuevo orden de las secciones que se ven en una página (ids en el orden elegido). */
  | { type: "ordenar-secciones"; ids: string[] }
  | { type: "agregar-seccion"; section: Section }
  | { type: "quitar-seccion"; id: string }
  | { type: "agregar-pagina"; page: SitePage }
  | { type: "pagina"; id: string; patch: Partial<SitePage> }
  | { type: "quitar-pagina"; id: string }
  | { type: "pie"; patch: Partial<FooterSettings> }
  | { type: "guardar-producto"; product: Product }
  | { type: "productos"; products: Product[] }
  | { type: "categorias"; categories: ProductCategory[] }
  | { type: "comercio"; patch: Partial<CommerceSettings> }
  | { type: "publicar" };

const today = () => new Date().toISOString().slice(0, 10);

export function siteReducer(site: Site, action: SiteAction): Site {
  const touched = (next: Site): Site => ({ ...next, updatedAt: today() });

  switch (action.type) {
    case "reemplazar":
      return action.site;
    case "perfil":
      return touched({ ...site, profile: { ...site.profile, ...action.patch } });
    case "practicas":
      return touched({
        ...site,
        practiceIds: action.practiceIds,
        practices: { ...site.practices, ...action.patch },
      });
    case "contacto":
      return touched({ ...site, contact: { ...site.contact, ...action.patch } });
    case "ajustes-productos":
      return touched({ ...site, productsSettings: { ...site.productsSettings, ...action.patch } });
    case "estilo":
      return touched({ ...site, style: { ...site.style, ...action.patch } });
    case "colores":
      // Paleta personalizada: cada color se elige por separado y se combina con los demás.
      return touched({
        ...site,
        style: {
          ...site.style,
          paletteId: "personalizada",
          customColors: { ...(site.style.customColors ?? DEFAULT_CUSTOM_COLORS), ...action.patch },
        },
      });
    case "plantilla":
      // Se vuelve a la disposición equivalente de la versión anterior.
      return touched({ ...site, template: action.template, layoutId: undefined });
    case "disposicion":
      return touched({ ...site, layoutId: action.layoutId, template: legacyTemplateOf(action.layoutId) });
    case "seccion":
      return touched({
        ...site,
        sections: site.sections.map((section) =>
          section.id === action.id ? { ...section, ...action.patch } : section,
        ),
      });
    case "datos-seccion":
      return touched({
        ...site,
        sections: site.sections.map((section) =>
          section.id === action.id ? { ...section, data: { ...section.data, ...action.data } } : section,
        ),
      });
    case "ordenar-secciones":
      return touched({ ...site, sections: reorder(site.sections, action.ids) });
    case "agregar-seccion":
      return touched({ ...site, sections: [...site.sections, action.section] });
    case "quitar-seccion":
      return touched({ ...site, sections: site.sections.filter((section) => section.id !== action.id) });
    case "agregar-pagina":
      return touched({ ...site, pages: [...site.pages, action.page] });
    case "pagina":
      return touched({
        ...site,
        pages: site.pages.map((page) => (page.id === action.id ? { ...page, ...action.patch } : page)),
      });
    case "quitar-pagina":
      // Inicio no se puede quitar; las secciones propias de la página se van con ella.
      if (site.pages.find((page) => page.id === action.id)?.starter === "inicio") return site;
      return touched({
        ...site,
        pages: site.pages.filter((page) => page.id !== action.id),
        sections: site.sections.filter((section) => section.pageId !== action.id),
      });
    case "pie":
      return touched({ ...site, footer: { ...site.footer, ...action.patch } });
    case "guardar-producto": {
      const exists = site.products.some((product) => product.id === action.product.id);
      const products = exists
        ? site.products.map((product) => (product.id === action.product.id ? action.product : product))
        : [...site.products, action.product];
      return touched({ ...site, products });
    }
    case "productos":
      return touched({ ...site, products: action.products });
    case "categorias": {
      // Los productos de una categoría que se quitó quedan sin categoría.
      const ids = new Set(action.categories.map((category) => category.id));
      return touched({
        ...site,
        categories: action.categories,
        products: site.products.map((product) =>
          product.categoryId && !ids.has(product.categoryId) ? { ...product, categoryId: "" } : product,
        ),
      });
    }
    case "comercio":
      return touched({ ...site, commerce: { ...site.commerce, ...action.patch } });
    case "publicar":
      return touched({ ...site, status: "publicado" });
  }
}

/**
 * Pone las secciones de `ids` en ese orden, en los mismos lugares que ocupaban.
 * Las demás secciones (de otras páginas) no se mueven.
 */
function reorder(sections: Section[], ids: string[]): Section[] {
  const slots = sections.map((section, index) => (ids.includes(section.id) ? index : -1)).filter((index) => index >= 0);
  const next = [...sections];
  ids.forEach((id, order) => {
    const section = sections.find((item) => item.id === id);
    if (section && slots[order] !== undefined) next[slots[order]] = section;
  });
  return next;
}

/** Acciones sobre la cuenta: el sitio activo, el plan y sus sitios. */
export type AccountAction =
  | { type: "sitio"; action: SiteAction }
  | { type: "activar"; siteId: string }
  /** Cambia el plan: los sitios que el plan nuevo no incluye quedan guardados como borrador (bloqueados). */
  | { type: "plan"; plan: PlanId; allowed: Site["siteType"][] }
  | { type: "crear-sitio"; site: Site }
  | { type: "dueno"; patch: Partial<Owner> }
  | { type: "reemplazar-cuenta"; account: Account };

export function accountReducer(account: Account, action: AccountAction): Account {
  switch (action.type) {
    case "sitio":
      return {
        ...account,
        sites: account.sites.map((site) => (site.id === account.activeSiteId ? siteReducer(site, action.action) : site)),
      };
    case "activar":
      return account.sites.some((site) => site.id === action.siteId) ? { ...account, activeSiteId: action.siteId } : account;
    case "plan": {
      const sites = account.sites.map((site) => ({ ...site, plan: action.plan }));
      const active = sites.find((site) => site.id === account.activeSiteId);
      const fallback = sites.find((site) => action.allowed.includes(site.siteType)) ?? sites[0];
      return {
        plan: action.plan,
        sites,
        activeSiteId: active && action.allowed.includes(active.siteType) ? active.id : fallback.id,
      };
    }
    case "dueno":
      return { ...account, owner: { ...ownerOf(account), ...action.patch } };
    case "crear-sitio":
      return {
        ...account,
        sites: [...account.sites.filter((site) => site.siteType !== action.site.siteType), action.site],
        activeSiteId: action.site.id,
      };
    case "reemplazar-cuenta":
      return action.account;
  }
}
