/**
 * Modelo de datos de la página de un comercio en Hubanti.
 * El mismo objeto `Site` alimenta el muro del editor y la página publicada:
 * "lo que ves es lo que verán tus clientes".
 */

export type PlanId = "semilla" | "crece" | "florece";

/** Plantillas base según el tipo de negocio. */
export type TemplateId = "alimentos" | "artesania" | "servicios";

/** Landing = una sola página. Web completa = varias páginas (pestañas). */
export type SiteType = "landing" | "web";

export type SiteStatus = "borrador" | "publicado";

export type FontId = "moderna" | "clasica" | "amigable";

export type TextSizeId = "pequeno" | "normal" | "grande";

export type ButtonShapeId = "recto" | "suave" | "redondo";

export type PaletteId = "tierra" | "bosque" | "oceano";

export interface SiteStyle {
  paletteId: PaletteId;
  fontId: FontId;
  textSize: TextSizeId;
  buttonShape: ButtonShapeId;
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
}

/** Páginas de una web completa: se ven como pestañas del menú. */
export type PageStarter = "inicio" | "tienda" | "historia" | "contacto" | "blog" | "blanco";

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
  /** Cuántos productos mostrar en Inicio; el resto se ve en la pestaña Tienda. */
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
  instagram: string;
  facebook: string;
  address: string;
  schedule: string;
  floatingWhatsapp: boolean;
  showMap: boolean;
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
  products: Product[];
  pages: SitePage[];
  sections: Section[];
  style: SiteStyle;
}
