import type { ExtraSectionType, PageStarter, PlanId, TemplateId } from "@/lib/types";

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
  monthly: number;
  yearly: number;
  productLimit: number | null;
  features: string[];
  /** Resumen de una línea para el paso "Elige tu plan". */
  summary: string;
}

export const PLANS: Plan[] = [
  {
    id: "semilla",
    name: "Semilla",
    tag: "Para empezar",
    monthly: 0,
    yearly: 0,
    productLimit: 10,
    features: [
      "1 landing con plantilla base",
      "Botón de WhatsApp",
      "Hasta 10 productos en vitrina",
      "Sello \"Prácticas declaradas\"",
    ],
    summary: "1 landing · WhatsApp · 10 productos",
  },
  {
    id: "crece",
    name: "Crece",
    tag: "Más elegido",
    monthly: 29900,
    yearly: 299000,
    productLimit: 100,
    features: [
      "Landing + página de ventas",
      "Hasta 100 productos",
      "Pedidos y pagos en línea",
      "3 plantillas para elegir",
      "Estadísticas básicas",
    ],
    summary: "Landing + ventas · 100 productos · pagos en línea",
  },
  {
    id: "florece",
    name: "Florece",
    tag: "Para marcas en expansión",
    monthly: 59900,
    yearly: 599000,
    productLimit: null,
    features: [
      "Landing o web completa",
      "Productos ilimitados",
      "Dominio propio",
      "3 plantillas, todas personalizables",
      "Estadísticas avanzadas y destacados",
    ],
    summary: "Landing o web completa · ilimitado · dominio propio",
  },
];

export function getPlan(id: PlanId): Plan {
  return PLANS.find((plan) => plan.id === id) ?? PLANS[0];
}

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
    name: "Alimentos y bienestar",
    shortName: "Alimentos",
    description: "Foto grande y productos en fila. Ideal para comida, cosmética natural y huertas.",
  },
  {
    id: "artesania",
    name: "Artesanía, moda y hogar",
    shortName: "Artesanía",
    description: "Galería tipo mosaico para lucir fotos de tus piezas.",
  },
  {
    id: "servicios",
    name: "Servicios, belleza y salud",
    shortName: "Servicios",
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
  { id: "tienda", name: "Tienda" },
  { id: "historia", name: "Historia" },
  { id: "blog", name: "Blog o recetas" },
  { id: "contacto", name: "Contacto" },
  { id: "blanco", name: "En blanco" },
];

/* ---------- ¿Qué deseas crear? (registro, paso 4) ---------- */

export type CreationGoal = "landing" | "catalogo" | "tienda";

export const CREATION_GOALS: { id: CreationGoal; name: string; description: string }[] = [
  {
    id: "landing",
    name: "Landing informativa",
    description: "Una página para contar quién eres y recibir mensajes por WhatsApp. Plan Semilla.",
  },
  {
    id: "catalogo",
    name: "Catálogo de productos",
    description: "Muestra tus productos con precio; los pedidos llegan por WhatsApp. Plan Semilla o Crece.",
  },
  {
    id: "tienda",
    name: "Tienda en línea",
    description: "Vende y recibe pagos en línea. Plan Crece o Florece.",
  },
];

export const PRODUCT_RANGES = ["Menos de 10", "Entre 10 y 50", "Entre 50 y 100", "Más de 100"];

export const DOCUMENT_TYPES = ["Cédula de ciudadanía", "Cédula de extranjería", "NIT"];
