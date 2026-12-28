/**
 * Modelo de datos de la página de un comercio en Hubanti.
 * El mismo objeto `Site` alimenta el muro del editor y la página publicada:
 * "lo que ves es lo que verán tus clientes".
 */

export type PlanId = "semilla" | "crece" | "florece";

/** Plantillas base según el tipo de negocio. */
export type TemplateId = "alimentos" | "artesania" | "servicios";

/** Disposiciones de los sitios: 5 de landing, 10 de web y 10 de tienda (ver lib/layouts.ts). */
export type LayoutId =
  | "titular" | "raiz" | "pulso" | "cercania" | "calma"
  | "hoja" | "revista" | "reticula" | "barrio" | "sobrio"
  | "bloque" | "oficio" | "ciudad" | "amable" | "huella"
  | "mercado" | "pasarela" | "boutique" | "oferta" | "taller"
  | "precision" | "pop" | "catalogo" | "diario" | "puro";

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
  /** Todos los planes: el comercio elige libremente principal, secundario y fondo. */
  | "personalizada";

/** Colores de la paleta personalizada (#rrggbb), elegidos con el selector de color. */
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

/** Medios de pago que acepta la tienda. */
export type PaymentMethod = "tarjeta" | "pse" | "nequi" | "contraentrega";

/** "Configurar ventas" de la tienda (Florece). Simulado en el front: falta la integración real. */
export interface CommerceSettings {
  /** Carrito de compras: si se apaga, los pedidos llegan por WhatsApp. */
  cart: boolean;
  /** Recibir pagos en línea con la pasarela de Hubanti (tarjeta, PSE o Nequi). */
  onlinePayments: boolean;
  paymentMethods: PaymentMethod[];
  /** Mostrar el botón de WhatsApp además del carrito. */
  whatsappButton: boolean;
  /** Pedido mínimo en pesos (0 = sin mínimo). */
  minOrder: number;
  /** Unidades máximas de un mismo producto por pedido. */
  maxUnits: number;
  /** Costo del envío en pesos y desde qué valor es gratis (0 = nunca). */
  shippingCost: number;
  freeShippingFrom: number;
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

/** Misión o visión: un texto corto con foto opcional (dentro de "Nuestra historia"). */
export interface StoryBlock {
  text: string;
  image: string;
  visible: boolean;
}

export interface ValueItem {
  id: string;
  name: string;
  description: string;
}

export interface ReviewItem {
  id: string;
  name: string;
  /** De 1 a 5. */
  stars: number;
  text: string;
  visible: boolean;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface LocationInfo {
  /** Punto físico (con dirección y mapa) o solo domicilios. */
  mode: "fisico" | "domicilios";
  address: string;
  city: string;
  schedule: string;
  zones: string[];
}

export interface AllyItem {
  id: string;
  name: string;
  logo: string;
  url: string;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  photo: string;
}

/** Contenido propio de cada tipo de sección (cada uno usa sus campos). */
export interface SectionData {
  mission?: StoryBlock;
  vision?: StoryBlock;
  values?: { items: ValueItem[]; visible: boolean };
  reviews?: ReviewItem[];
  faqs?: FaqItem[];
  location?: LocationInfo;
  allies?: AllyItem[];
  team?: TeamMember[];
}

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
  data?: SectionData;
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
  /** Nombre del sitio en "Mis sitios" (opcional: si falta se usa "Mi landing", "Mi web"…). */
  label?: string;
  plan: PlanId;
  /** Disposición de la versión anterior: se conserva para poder volver a ella. */
  template: TemplateId;
  /** Disposición elegida. Si falta, se toma la equivalente de `template` (ver layoutOf). */
  layoutId?: LayoutId;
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
/** Persona dueña de la cuenta ("Mi perfil" en el menú de la cuenta). */
export interface Owner {
  /** Foto reducida (data URL) o "" si no tiene. */
  photo: string;
  firstName: string;
  lastName: string;
  /** Nombre corto con el que la saluda el panel. */
  nickname: string;
  /** AAAA-MM-DD o "". */
  birthDate: string;
  /** Celular de contacto, solo dígitos. */
  phone: string;
  email: string;
  /** Correo con el que inicia sesión ("Acceso y seguridad"). */
  loginEmail: string;
}

export interface Account {
  /** Dueña de la cuenta. Las cuentas guardadas antes de "Mi perfil" no lo tienen: ver ownerOf. */
  owner?: Owner;
  plan: PlanId;
  /** Sitio que se está editando en el panel. */
  activeSiteId: string;
  sites: Site[];
}
