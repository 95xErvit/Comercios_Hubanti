import type { IconName } from "@/components/ui/Icon";
import type { ExtraSectionType, PageStarter, PaymentMethod, PlanId, SiteType, SocialNetwork, TemplateId } from "@/lib/types";

/* ---------- Categorías principales del negocio ---------- */

export interface Category {
  id: string;
  name: string;
}

export const CATEGORIES: Category[] = [
  { id: "alimentos", name: "Alimentos y bienestar" },
  { id: "artesania", name: "Artesanía, moda y hogar" },
  { id: "belleza", name: "Belleza y cuidado natural" },
  { id: "servicios", name: "Servicios, belleza y salud" },
];

export function getCategory(id: string): Category {
  return CATEGORIES.find((category) => category.id === id) ?? CATEGORIES[0];
}

/* ---------- Prácticas declaradas (no se piden certificados en el MVP) ---------- */

export type PracticeGroupId = "bienestar" | "ambiente" | "comunidad";

export interface Practice {
  id: string;
  label: string;
  group: PracticeGroupId;
}

export const PRACTICE_GROUPS: { id: PracticeGroupId; name: string }[] = [
  { id: "bienestar", name: "Bienestar y salud" },
  { id: "ambiente", name: "Ambiente" },
  { id: "comunidad", name: "Comunidad" },
];

export const PRACTICES: Practice[] = [
  { id: "ingredientes-naturales", label: "Ingredientes naturales", group: "bienestar" },
  { id: "sin-quimicos", label: "Sin químicos agresivos", group: "bienestar" },
  { id: "libre-crueldad", label: "Libre de crueldad animal", group: "bienestar" },
  { id: "alimentacion-saludable", label: "Alimentación saludable", group: "bienestar" },
  { id: "empaques-reutilizables", label: "Empaques reutilizables", group: "ambiente" },
  { id: "materiales-reciclados", label: "Materiales reciclados", group: "ambiente" },
  { id: "produccion-local", label: "Producción local", group: "ambiente" },
  { id: "bajo-consumo-agua", label: "Bajo consumo de agua", group: "ambiente" },
  { id: "comercio-justo", label: "Comercio justo", group: "comunidad" },
  { id: "mujeres-comunidades", label: "Trabajo con mujeres o comunidades", group: "comunidad" },
  { id: "proveedores-locales", label: "Proveedores locales", group: "comunidad" },
  { id: "educacion-talleres", label: "Educación y talleres", group: "comunidad" },
];

export function getPractice(id: string): Practice | undefined {
  return PRACTICES.find((practice) => practice.id === id);
}

export function practiceLabels(ids: string[]): string[] {
  return ids.map((id) => getPractice(id)?.label).filter((label): label is string => Boolean(label));
}

/* ---------- Planes ---------- */

export interface Plan {
  id: PlanId;
  name: string;
  tag: string;
  /** Precio mensual después del periodo gratis (si lo hay). */
  monthly: number;
  yearly: number;
  /** Meses gratis al empezar (0 = se paga desde el inicio). */
  freeMonths: number;
  /** Límite de productos de la web o tienda (null = ilimitado). La landing no tiene productos. */
  productLimit: number | null;
  /** Sitios que incluye el plan, en el orden de "Mis sitios". */
  sites: SiteType[];
  /** Estadísticas avanzadas, destacados, dominio propio y pagos en línea. */
  advanced: boolean;
  /** Cuántas paletas y tipografías puede elegir (las primeras de lib/theme). */
  palettes: number;
  fonts: number;
  features: string[];
  /** Lo que el plan no incluye (✗ en "Cambiar de plan"). */
  excluded: string[];
  /** Tres líneas para la ventana "Para crear otra web, cambia de plan". */
  highlights: string[];
  /** Resumen de una línea para el paso "Elige tu plan". */
  summary: string;
}

export const PLANS: Plan[] = [
  {
    id: "semilla",
    name: "Semilla",
    tag: "Para empezar",
    monthly: 19900,
    yearly: 199000,
    freeMonths: 3,
    productLimit: null,
    sites: ["landing"],
    advanced: false,
    palettes: 5,
    fonts: 3,
    features: ["1 landing con estilos", "Botón de WhatsApp", "Estadísticas básicas"],
    excluded: ["Web completa con varias páginas", "Pagos en línea", "Dominio propio"],
    highlights: ["1 landing con estilos", "Botón de WhatsApp", "Estadísticas básicas"],
    summary: "1 landing · WhatsApp · Estadísticas básicas",
  },
  {
    id: "crece",
    name: "Crece",
    tag: "Más elegido",
    monthly: 29900,
    yearly: 299000,
    freeMonths: 0,
    productLimit: 100,
    sites: ["landing", "web"],
    advanced: false,
    palettes: 10,
    fonts: 5,
    features: ["Landing + web con catálogo de productos", "Hasta 100 productos", "Estilos para elegir", "Estadísticas básicas"],
    excluded: ["Tienda en línea con carrito", "Pagos en línea", "Dominio propio"],
    highlights: ["Landing + web completa", "Hasta 100 productos", "Pedidos por WhatsApp"],
    summary: "Landing + web con catálogo · 100 productos",
  },
  {
    id: "florece",
    name: "Florece",
    tag: "Para marcas en expansión",
    monthly: 59900,
    yearly: 599000,
    freeMonths: 0,
    productLimit: null,
    sites: ["landing", "web", "tienda"],
    advanced: true,
    palettes: 10,
    fonts: 10,
    features: [
      "Landing, web completa y Tienda",
      "Productos ilimitados",
      "Pedidos y pagos en línea",
      "Dominio propio",
      "Estilos para elegir",
      "Estadísticas avanzadas y destacados",
    ],
    excluded: [],
    highlights: ["Tienda en línea con carrito de compras", "Puedes quitar el botón de WhatsApp", "Productos ilimitados y dominio propio"],
    summary: "Landing, web y tienda · Pagos en línea · Ilimitado",
  },
];

/* ---------- Tipos de sitio ("Mis sitios") ---------- */

export interface SiteKind {
  id: SiteType;
  /** "Landing", "Web", "Tienda". */
  name: string;
  /** "Mi landing", "Mi web", "Mi tienda". */
  mine: string;
  description: string;
  includes: string[];
  icon: IconName;
}

export const SITE_KINDS: SiteKind[] = [
  {
    id: "landing",
    name: "Landing",
    mine: "Mi landing",
    description: "Una sola página para contar quién eres y lo que haces, y recibir mensajes por WhatsApp. Sin productos.",
    includes: ["1 página", "Historia y prácticas", "Botón de WhatsApp"],
    icon: "browsers",
  },
  {
    id: "web",
    name: "Web",
    mine: "Mi web",
    description: "Varias páginas con menú y un catálogo de productos con buscador y filtros.",
    includes: ["Páginas en pestañas", "Catálogo con filtros", "Pedidos por WhatsApp"],
    icon: "squares-four",
  },
  {
    id: "tienda",
    name: "Tienda",
    mine: "Mi tienda",
    description: "Tu web con carrito de compras, categorías y pagos en línea. Los envíos los hace un aliado logístico.",
    includes: ["Carrito y pagos en línea", "Categorías de productos", "Envíos con Melonn"],
    icon: "storefront",
  },
];

export function getSiteKind(id: SiteType): SiteKind {
  return SITE_KINDS.find((kind) => kind.id === id) ?? SITE_KINDS[0];
}

/** Primer plan que incluye ese tipo de sitio. */
export function planForSite(type: SiteType): Plan {
  return PLANS.find((plan) => plan.sites.includes(type)) ?? PLANS[PLANS.length - 1];
}

/** Orden de los planes: sirve para saber si un cambio sube o baja de plan. */
export function planRank(id: PlanId): number {
  return PLANS.findIndex((plan) => plan.id === id);
}

export function getPlan(id: PlanId): Plan {
  return PLANS.find((plan) => plan.id === id) ?? PLANS[0];
}

/** "Gratis por 3 meses" o null si el plan se paga desde el inicio. */
export function planTrialLabel(plan: Plan): string | null {
  return plan.freeMonths > 0 ? `Gratis por ${plan.freeMonths} meses` : null;
}

/* ---------- Redes sociales del pie de página ---------- */

export const SOCIAL_NETWORKS: { id: SocialNetwork; name: string; icon: IconName; placeholder: string }[] = [
  { id: "instagram", name: "Instagram", icon: "instagram", placeholder: "https://instagram.com/tunegocio" },
  { id: "facebook", name: "Facebook", icon: "facebook", placeholder: "https://facebook.com/tunegocio" },
  { id: "tiktok", name: "TikTok", icon: "tiktok", placeholder: "https://tiktok.com/@tunegocio" },
  { id: "x", name: "X (Twitter)", icon: "x-twitter", placeholder: "https://x.com/tunegocio" },
  { id: "youtube", name: "YouTube", icon: "youtube", placeholder: "https://youtube.com/@tunegocio" },
  { id: "linkedin", name: "LinkedIn", icon: "linkedin", placeholder: "https://linkedin.com/company/tunegocio" },
  { id: "web", name: "Sitio web", icon: "globe", placeholder: "https://tunegocio.com" },
];

export function getSocialNetwork(id: SocialNetwork) {
  return SOCIAL_NETWORKS.find((network) => network.id === id) ?? SOCIAL_NETWORKS[0];
}

/** Documentos legales sugeridos para el pie de página. */
export const LEGAL_SUGGESTIONS = [
  "Términos y condiciones",
  "Política de tratamiento de datos",
  "Política de cambios y devoluciones",
  "Política de envíos",
];

/** Tamaño máximo de cada PDF. */
export const MAX_PDF_BYTES = 8 * 1024 * 1024;

/* ---------- Plantillas ---------- */

export interface Template {
  id: TemplateId;
  name: string;
  /** Nombre corto que se ve bajo el círculo tipo historia. */
  shortName: string;
  description: string;
}

export const TEMPLATES: Template[] = [
  {
    id: "alimentos",
    name: "Vitrina",
    shortName: "Vitrina",
    description: "Foto grande y productos en fila. Ideal para comida, cosmética natural y huertas.",
  },
  {
    id: "artesania",
    name: "Mosaico",
    shortName: "Mosaico",
    description: "Galería tipo mosaico para lucir fotos de tus piezas.",
  },
  {
    id: "servicios",
    name: "Perfil",
    shortName: "Perfil",
    description: "Perfil centrado y lista de servicios con botón de reserva por WhatsApp.",
  },
];

export function getTemplate(id: TemplateId): Template {
  return TEMPLATES.find((template) => template.id === id) ?? TEMPLATES[0];
}

/* ---------- Secciones que se pueden agregar al muro ---------- */

export interface ExtraSectionOption {
  type: ExtraSectionType;
  name: string;
  description: string;
}

export const EXTRA_SECTIONS: ExtraSectionOption[] = [
  { type: "galeria", name: "Galería de fotos", description: "Mosaico de imágenes" },
  { type: "resenas", name: "Reseñas", description: "Opiniones de tus clientes" },
  { type: "preguntas", name: "Preguntas frecuentes", description: "Respuestas rápidas" },
  { type: "video", name: "Video", description: "De YouTube o Instagram" },
  { type: "equipo", name: "Equipo", description: "Las personas detrás" },
  { type: "ubicacion", name: "Ubicación", description: "Mapa y horarios" },
  { type: "aliados", name: "Aliados", description: "Logos de quienes te apoyan" },
  { type: "texto", name: "Texto libre", description: "Título y párrafo" },
];

export function getExtraSection(type: ExtraSectionType): ExtraSectionOption {
  return EXTRA_SECTIONS.find((option) => option.type === type) ?? EXTRA_SECTIONS[0];
}

/* ---------- Puntos de partida para una página nueva ---------- */

export const PAGE_STARTERS: { id: PageStarter; name: string }[] = [
  { id: "productos", name: "Productos" },
  { id: "historia", name: "Historia" },
  { id: "blog", name: "Blog o recetas" },
  { id: "blanco", name: "En blanco" },
];

/* ---------- ¿Qué deseas crear? (registro, paso 4) ---------- */

export type CreationGoal = "landing" | "catalogo" | "tienda";

export const CREATION_GOALS: { id: CreationGoal; name: string; description: string; plan: PlanId }[] = [
  {
    id: "landing",
    name: "Landing informativa",
    description: "Una página para contar quién eres y recibir mensajes por WhatsApp. Plan Semilla.",
    plan: "semilla",
  },
  {
    id: "catalogo",
    name: "Catálogo de productos",
    description: "Una web con tus productos, buscador y filtros; los pedidos llegan por WhatsApp. Plan Crece.",
    plan: "crece",
  },
  {
    id: "tienda",
    name: "Tienda en línea",
    description: "Carrito, categorías y pagos en línea; los envíos los hace un aliado logístico. Plan Florece.",
    plan: "florece",
  },
];

/** Disposición sugerida según la categoría del negocio. */
export function templateForCategory(categoryId: string): TemplateId {
  const map: Record<string, TemplateId> = { artesania: "artesania", servicios: "servicios" };
  return map[categoryId] ?? "alimentos";
}

/* ---------- Catálogo publicado: orden de los productos ---------- */

export type ProductSort = "destacados" | "menor-precio" | "mayor-precio" | "a-z" | "z-a";

export const PRODUCT_SORTS: { id: ProductSort; name: string }[] = [
  { id: "destacados", name: "Destacados primero" },
  { id: "menor-precio", name: "Menor precio" },
  { id: "mayor-precio", name: "Mayor precio" },
  { id: "a-z", name: "Nombre de la A a la Z" },
  { id: "z-a", name: "Nombre de la Z a la A" },
];

/* ---------- Medios de pago (tienda y cambio de plan) ---------- */

export const PAYMENT_METHODS: { id: PaymentMethod; name: string; online: boolean }[] = [
  { id: "tarjeta", name: "Tarjeta", online: true },
  { id: "pse", name: "PSE", online: true },
  { id: "nequi", name: "Nequi", online: true },
  { id: "contraentrega", name: "Contraentrega", online: false },
];

export const PSE_BANKS = ["Bancolombia", "Banco de Bogotá", "Davivienda", "BBVA", "Banco Popular", "Nu Colombia"];

export const PRODUCT_RANGES = ["Menos de 10", "Entre 10 y 50", "Entre 50 y 100", "Más de 100"];

export const DOCUMENT_TYPES = ["Cédula de ciudadanía", "Cédula de extranjería", "NIT"];
