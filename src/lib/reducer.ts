import type {
  ContactSettings,
  PracticesSettings,
  Product,
  Profile,
  ProductsSettings,
  Section,
  Site,
  SitePage,
  SiteStyle,
  SiteType,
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
  | { type: "plantilla"; template: TemplateId }
  | { type: "tipo-sitio"; siteType: SiteType }
  | { type: "seccion"; id: string; patch: Partial<Section> }
  | { type: "agregar-seccion"; section: Section }
  | { type: "agregar-pagina"; page: SitePage }
  | { type: "guardar-producto"; product: Product }
  | { type: "productos"; products: Product[] }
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
    case "plantilla":
      return touched({ ...site, template: action.template });
    case "tipo-sitio":
      return touched({ ...site, siteType: action.siteType });
    case "seccion":
      return touched({
        ...site,
        sections: site.sections.map((section) =>
          section.id === action.id ? { ...section, ...action.patch } : section,
        ),
      });
    case "agregar-seccion":
      return touched({ ...site, sections: [...site.sections, action.section] });
    case "agregar-pagina":
      return touched({ ...site, pages: [...site.pages, action.page] });
    case "guardar-producto": {
      const exists = site.products.some((product) => product.id === action.product.id);
      const products = exists
        ? site.products.map((product) => (product.id === action.product.id ? action.product : product))
        : [...site.products, action.product];
      return touched({ ...site, products });
    }
    case "productos":
      return touched({ ...site, products: action.products });
    case "publicar":
      return touched({ ...site, status: "publicado" });
  }
}
