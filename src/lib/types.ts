/**
 * Modelo de datos de la página de un comercio en Hubanti.
 * El mismo objeto `Site` alimenta el muro del editor y la página publicada:
 * "lo que ves es lo que verán tus clientes".
 */

export type PlanId = "semilla" | "crece" | "florece";

/** Plantillas base según el tipo de negocio. */
export type TemplateId = "alimentos" | "artesania" | "servicios";

/**
 * Tipos de sitio que puede tener un comercio, según su plan:
 * - landing: una sola página (Semilla, Crece y Florece).
 * - web: varias páginas con catálogo de productos (Crece y Florece).
 * - tienda: web con carrito, categorías y pagos en línea (Florece).
 */
export type SiteType = "landing" | "web" | "tienda";

export type SiteStatus = "borrador" | "publicado";

export type FontId =
  | "moderna"
  | "clasica"
  | "amigable"
  | "editorial"
  | "contemporanea"
  | "elegante"
  | "artesanal"
  | "robusta"
  | "suave"
  | "natural";

export type TextSizeId = "pequeno" | "normal" | "grande";

export type ButtonShapeId = "recto" | "suave" | "redondo";

export type PaletteId =
  | "tierra"
  | "bosque"
  | "oceano"
  | "girasol"
  | "lavanda"
  | "coral"
  | "pizarra"
  | "oliva"
  | "vino"
  | "cacao"
  /** Plan Florece: el comercio elige principal, secundario y fondo de la tabla de colores. */
  | "personalizada";

/** Colores de la paleta personalizada, elegidos de la tabla de colores (lib/theme). */
export interface CustomColors {
  primary: string;
  secondary: string;
  background: string;
}

/** Plantillas de pie de página: todas toman los colores de la paleta elegida. */
export type FooterId = "columnas" | "clasico" | "llamado" | "minimal";

export interface SiteStyle {
  paletteId: PaletteId;
  fontId: FontId;
  textSize: TextSizeId;
  buttonShape: ButtonShapeId;
  footerId: FooterId;
  /** Solo con paletteId "personalizada". */
  customColors?: CustomColors;
}

export interface Profile {
  name: string;
  /** Id de la categoría principal (ver CATEGORIES). */
  categoryId: string;
  city: string;
  whatsapp: string;
  /** Descripción corta, como la bio de Instagram. */
  bio: string;
  /** Imágenes subidas por el comercio (data URL reducida). Vacío = marcador gris. */
  coverImage: string;
  logoImage: string;
}

export interface Product {
  id: string;
  name: string;
  price: number;
  stock: number;
  description: string;
  practiceIds: string[];
  featured: boolean;
  visible: boolean;
  /** Fotos en data URL reducida. Vacío = marcador gris. */
  photos: string[];
  /** Categoría de la tienda (solo sitios tipo tienda). Vacío = sin categoría. */
  categoryId: string;
}

/** Categoría de productos de una tienda (camisetas, jeans, polos…). */
export interface ProductCategory {
  id: string;
  name: string;
}

/** Pagos y envíos de la tienda. Simulados en el front: falta la integración real. */
export interface CommerceSettings {
  /** Recibir pagos en línea con la pasarela de Hubanti. */
  onlinePayments: boolean;
  /** Envíos con un operador logístico aliado (por ahora, Melonn). */
  melonn: boolean;
}

/** Páginas de una web completa: se ven como pestañas del menú. */
export type PageStarter = "inicio" | "productos" | "historia" | "contacto" | "blog" | "blanco";

export interface SitePage {
  id: string;
  name: string;
  starter: PageStarter;
  showInMenu: boolean;
}

export type CoreSectionType = "historia" | "productos" | "practicas" | "contacto";

export type ExtraSectionType =
  | "galeria"
  | "resenas"
  | "preguntas"
  | "video"
  | "equipo"
  | "ubicacion"
  | "aliados"
  | "texto";

export type SectionType = CoreSectionType | ExtraSectionType;

export interface Section {
  id: string;
  type: SectionType;
  pageId: string;
  visible: boolean;
  /** Título visible de la sección. */
  title: string;
  /** Texto libre de la sección (historia, texto libre, preguntas…). */
  body: string;
  /** Foto opcional de la sección (historia). */
  image: string;
}

export interface ProductsSettings {
  /** Cuántos productos mostrar en Inicio; el resto se ve en la pestaña Productos. */
  homeCount: number;
  showPrices: boolean;
  whatsappButton: boolean;
}

export interface PracticesSettings {
  /** "Cuéntalo con tus palabras": aparece debajo de las prácticas. */
  note: string;
}

export interface ContactSettings {
  whatsapp: string;
  /** El comercio confirmó el número con un código (simulado en el front). */
  whatsappVerified: boolean;
  autoMessage: string;
  /** Redes del comercio: se muestran como íconos en el pie de página. */
  socials: SocialLink[];
  address: string;
  schedule: string;
  floatingWhatsapp: boolean;
  showMap: boolean;
}

export type SocialNetwork = "instagram" | "facebook" | "tiktok" | "x" | "youtube" | "linkedin" | "web";

export interface SocialLink {
  id: string;
  network: SocialNetwork;
  /** Dirección completa del perfil (https://…). */
  url: string;
}

/** Documento legal del pie de página (términos, tratamiento de datos…). */
export interface LegalDocument {
  id: string;
  title: string;
  /** Nombre del PDF subido. Vacío = aún no se ha subido. El archivo vive en IndexedDB (ver lib/documents). */
  fileName: string;
}

export interface FooterSettings {
  /** Mostrar las páginas del menú en el pie. */
  showMenu: boolean;
  legal: LegalDocument[];
}

export interface Site {
  id: string;
  slug: string;
  plan: PlanId;
  template: TemplateId;
  siteType: SiteType;
  status: SiteStatus;
  updatedAt: string;
  profile: Profile;
  /** Prácticas que el comercio declara (no se piden certificados en el MVP). */
  practiceIds: string[];
  practices: PracticesSettings;
  productsSettings: ProductsSettings;
  contact: ContactSettings;
  footer: FooterSettings;
  products: Product[];
  /** Categorías de productos (solo tienda). */
  categories: ProductCategory[];
  commerce: CommerceSettings;
  pages: SitePage[];
  sections: Section[];
  style: SiteStyle;
}

/**
 * Cuenta del comercio: un plan y los sitios que ese plan permite
 * (Semilla: landing; Crece: landing y web; Florece: landing, web y tienda).
 */
export interface Account {
  plan: PlanId;
  /** Sitio que se está editando en el panel. */
  activeSiteId: string;
  sites: Site[];
}
