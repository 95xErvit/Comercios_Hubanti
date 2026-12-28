import type { CSSProperties } from "react";
import { getFont, getPalette } from "@/lib/theme";
import type { FontId, LayoutId, PaletteId, Site, SiteType, TemplateId } from "@/lib/types";

/**
 * Disposiciones de los sitios de los comercios.
 *
 * Una disposición cambia solo la estructura y la composición del sitio (portada, marco de las
 * secciones, catálogo, tarjetas, navegación y ritmo). Nunca cambia los colores ni las fuentes:
 * esos los elige el comercio en «Estilo de tu página».
 */

/** Cómo se presentan el logo, el nombre, la foto de portada y el botón principal. */
export type HeroVariant =
  | "perfil"
  | "titular"
  | "dividido"
  | "inmersivo"
  | "centrado"
  | "collage"
  | "sello"
  | "banda"
  | "formas"
  | "impacto";

/** Cómo se enmarca cada sección. */
export type FrameVariant = "tarjeta" | "filete" | "banda" | "nota" | "doble";

/** Cómo se reparten los productos. */
export type CatalogVariant =
  | "cuadricula"
  | "densa"
  | "mosaico"
  | "editorial"
  | "vertical"
  | "lista"
  | "tabla"
  | "capitulos";

/** Cómo se ve cada producto dentro del catálogo. */
export type CardVariant = "flotante" | "pie" | "etiqueta" | "forma" | "contorno" | "limpia";

/** Forma de las pestañas de la web y la tienda. */
export type NavVariant = "subrayada" | "centrada" | "segmentos" | "pildoras";

/** Forma de los filtros por categoría de la tienda. */
export type FilterVariant = "chips" | "miniaturas" | "texto" | "desplegable";

export interface Rhythm {
  maxWidth: "angosto" | "medio" | "ancho";
  sectionGap: "junto" | "normal" | "amplio";
  cardRadius: "recto" | "suave" | "redondo";
  headingScale: "contenida" | "normal" | "grande" | "enorme";
  photoRatio: "1/1" | "4/5" | "2/3" | "3/2";
  texture: "ninguna" | "papel" | "puntos";
}

export interface Layout {
  id: LayoutId;
  siteType: SiteType;
  name: string;
  description: string;
  /** Solo una sugerencia en texto: nunca se aplica sola. */
  suggestion: { paletteId: Exclude<PaletteId, "personalizada">; fontId: FontId };
  hero: HeroVariant;
  frame: FrameVariant;
  catalog: CatalogVariant;
  card: CardVariant;
  nav: NavVariant;
  filter: FilterVariant;
  rhythm: Rhythm;
  /** Insignias de producto con datos que ya existen. */
  badges: { featured: boolean; lowStock: boolean };
  /** Muestra las prácticas de cada producto en su tarjeta. */
  productPractices: boolean;
  /** Barra fija del carrito en celular (solo tienda). */
  stickyCart: boolean;
}

type LayoutInput = Omit<Layout, "filter" | "badges" | "productPractices" | "stickyCart" | "rhythm"> &
  Partial<Pick<Layout, "filter" | "badges" | "productPractices" | "stickyCart">> & {
    rhythm: [Rhythm["maxWidth"], Rhythm["sectionGap"], Rhythm["cardRadius"], Rhythm["headingScale"], Rhythm["photoRatio"], Rhythm["texture"]];
  };

function layout(input: LayoutInput): Layout {
  const [maxWidth, sectionGap, cardRadius, headingScale, photoRatio, texture] = input.rhythm;
  return {
    filter: "chips",
    badges: { featured: false, lowStock: false },
    productPractices: false,
    stickyCart: false,
    ...input,
    rhythm: { maxWidth, sectionGap, cardRadius, headingScale, photoRatio, texture },
  };
}

// Las landing no tienen catálogo ni pestañas: esos campos no tienen efecto en ellas.
const LANDING = { catalog: "cuadricula", card: "pie", nav: "subrayada" } as const;

export const LAYOUTS: Layout[] = [
  // ——— Landing ———
  layout({
    id: "titular", siteType: "landing", name: "Titular",
    description: "Tu nombre y tu historia en grande, sin tarjetas: manda el texto.",
    suggestion: { paletteId: "pizarra", fontId: "editorial" },
    hero: "titular", frame: "filete", ...LANDING,
    rhythm: ["angosto", "amplio", "recto", "enorme", "3/2", "ninguna"],
  }),
  layout({
    id: "raiz", siteType: "landing", name: "Raíz",
    description: "Foto a todo el ancho y secciones como notas de papel.",
    suggestion: { paletteId: "bosque", fontId: "natural" },
    hero: "inmersivo", frame: "nota", ...LANDING,
    rhythm: ["medio", "amplio", "redondo", "grande", "4/5", "papel"],
  }),
  layout({
    id: "pulso", siteType: "landing", name: "Pulso",
    description: "Bloques de color y un botón que siempre se ve.",
    suggestion: { paletteId: "coral", fontId: "robusta" },
    hero: "dividido", frame: "banda", ...LANDING,
    rhythm: ["ancho", "junto", "recto", "grande", "3/2", "ninguna"],
  }),
  layout({
    id: "cercania", siteType: "landing", name: "Cercanía",
    description: "Las personas primero: equipo y reseñas con más presencia.",
    suggestion: { paletteId: "oceano", fontId: "amigable" },
    hero: "collage", frame: "nota", ...LANDING,
    rhythm: ["medio", "normal", "redondo", "normal", "1/1", "ninguna"],
  }),
  layout({
    id: "calma", siteType: "landing", name: "Calma",
    description: "Centrada, con mucho espacio y una idea a la vez.",
    suggestion: { paletteId: "pizarra", fontId: "elegante" },
    hero: "centrado", frame: "filete", ...LANDING,
    rhythm: ["angosto", "amplio", "recto", "contenida", "3/2", "ninguna"],
  }),

  // ——— Web completa ———
  layout({
    id: "hoja", siteType: "web", name: "Hoja",
    description: "Editorial y material: foto vertical, papel y un producto protagonista.",
    suggestion: { paletteId: "oliva", fontId: "natural" },
    hero: "dividido", frame: "nota", catalog: "editorial", card: "limpia", nav: "subrayada",
    rhythm: ["medio", "amplio", "suave", "grande", "4/5", "papel"],
  }),
  layout({
    id: "revista", siteType: "web", name: "Revista",
    description: "Titulares grandes y una cuadrícula asimétrica, como una revista.",
    suggestion: { paletteId: "vino", fontId: "editorial" },
    hero: "titular", frame: "filete", catalog: "editorial", card: "pie", nav: "centrada",
    rhythm: ["ancho", "amplio", "recto", "enorme", "3/2", "ninguna"],
  }),
  layout({
    id: "reticula", siteType: "web", name: "Retícula",
    description: "Compacta y ordenada, para catálogos amplios.",
    suggestion: { paletteId: "oceano", fontId: "contemporanea" },
    hero: "banda", frame: "tarjeta", catalog: "densa", card: "pie", nav: "segmentos",
    rhythm: ["ancho", "junto", "suave", "contenida", "1/1", "ninguna"],
  }),
  layout({
    id: "barrio", siteType: "web", name: "Barrio",
    description: "Cálida y cercana, con tu gente en la portada.",
    suggestion: { paletteId: "tierra", fontId: "amigable" },
    hero: "collage", frame: "tarjeta", catalog: "cuadricula", card: "pie", nav: "subrayada",
    rhythm: ["medio", "normal", "redondo", "normal", "1/1", "ninguna"],
  }),
  layout({
    id: "sobrio", siteType: "web", name: "Sobrio",
    description: "Mucho espacio y un catálogo en lista.",
    suggestion: { paletteId: "pizarra", fontId: "moderna" },
    hero: "centrado", frame: "filete", catalog: "lista", card: "limpia", nav: "centrada",
    rhythm: ["medio", "amplio", "recto", "normal", "3/2", "ninguna"],
  }),
  layout({
    id: "bloque", siteType: "web", name: "Bloque",
    description: "Formas y color como identidad.",
    suggestion: { paletteId: "lavanda", fontId: "contemporanea" },
    hero: "formas", frame: "doble", catalog: "editorial", card: "forma", nav: "pildoras",
    rhythm: ["ancho", "normal", "recto", "grande", "1/1", "ninguna"],
  }),
  layout({
    id: "oficio", siteType: "web", name: "Oficio",
    description: "Sello, marcos finos y precios como etiqueta: hecho a mano.",
    suggestion: { paletteId: "cacao", fontId: "clasica" },
    hero: "sello", frame: "doble", catalog: "vertical", card: "etiqueta", nav: "subrayada",
    rhythm: ["medio", "normal", "suave", "normal", "4/5", "papel"],
  }),
  layout({
    id: "ciudad", siteType: "web", name: "Ciudad",
    description: "Fotos a sangre y un mosaico sin espacios.",
    suggestion: { paletteId: "pizarra", fontId: "robusta" },
    hero: "inmersivo", frame: "banda", catalog: "mosaico", card: "flotante", nav: "pildoras",
    rhythm: ["ancho", "junto", "recto", "enorme", "2/3", "ninguna"],
  }),
  layout({
    id: "amable", siteType: "web", name: "Amable",
    description: "Formas suaves y botones grandes, fácil para todos.",
    suggestion: { paletteId: "girasol", fontId: "suave" },
    hero: "centrado", frame: "tarjeta", catalog: "cuadricula", card: "limpia", nav: "pildoras",
    rhythm: ["medio", "normal", "redondo", "normal", "1/1", "puntos"],
  }),
  layout({
    id: "huella", siteType: "web", name: "Huella",
    description: "Tus prácticas al frente: comunica el impacto de lo que haces.",
    suggestion: { paletteId: "bosque", fontId: "moderna" },
    hero: "impacto", frame: "banda", catalog: "lista", card: "limpia", nav: "subrayada",
    productPractices: true,
    rhythm: ["ancho", "amplio", "suave", "grande", "3/2", "ninguna"],
  }),

  // ——— Tienda ———
  layout({
    id: "mercado", siteType: "tienda", name: "Mercado",
    description: "Categorías con foto y las prácticas de cada producto a la vista.",
    suggestion: { paletteId: "bosque", fontId: "natural" },
    hero: "banda", frame: "tarjeta", catalog: "cuadricula", card: "pie", nav: "subrayada",
    filter: "miniaturas", productPractices: true,
    rhythm: ["ancho", "normal", "suave", "normal", "1/1", "papel"],
  }),
  layout({
    id: "pasarela", siteType: "tienda", name: "Pasarela",
    description: "Manda la fotografía: fotos verticales y precio discreto.",
    suggestion: { paletteId: "pizarra", fontId: "editorial" },
    hero: "inmersivo", frame: "filete", catalog: "vertical", card: "pie", nav: "centrada",
    filter: "texto",
    rhythm: ["ancho", "normal", "recto", "enorme", "2/3", "ninguna"],
  }),
  layout({
    id: "boutique", siteType: "tienda", name: "Boutique",
    description: "Pocos productos, mucho aire y un trato cuidado.",
    suggestion: { paletteId: "cacao", fontId: "elegante" },
    hero: "centrado", frame: "filete", catalog: "cuadricula", card: "pie", nav: "centrada",
    filter: "desplegable",
    rhythm: ["medio", "amplio", "recto", "grande", "4/5", "ninguna"],
  }),
  layout({
    id: "oferta", siteType: "tienda", name: "Oferta",
    description: "Destacados y últimas unidades al frente, con el carrito siempre a mano.",
    suggestion: { paletteId: "coral", fontId: "robusta" },
    hero: "impacto", frame: "banda", catalog: "densa", card: "contorno", nav: "pildoras",
    badges: { featured: true, lowStock: true }, stickyCart: true,
    rhythm: ["ancho", "junto", "suave", "grande", "1/1", "ninguna"],
  }),
  layout({
    id: "taller", siteType: "tienda", name: "Taller",
    description: "La pieza y el proceso: sello, mosaico y etiquetas.",
    suggestion: { paletteId: "tierra", fontId: "clasica" },
    hero: "sello", frame: "doble", catalog: "mosaico", card: "etiqueta", nav: "subrayada",
    rhythm: ["medio", "normal", "suave", "normal", "1/1", "papel"],
  }),
  layout({
    id: "precision", siteType: "tienda", name: "Precisión",
    description: "Información ordenada: buscador al frente y productos en tabla.",
    suggestion: { paletteId: "oceano", fontId: "contemporanea" },
    hero: "banda", frame: "tarjeta", catalog: "tabla", card: "pie", nav: "segmentos",
    rhythm: ["ancho", "junto", "suave", "contenida", "1/1", "ninguna"],
  }),
  layout({
    id: "pop", siteType: "tienda", name: "Pop",
    description: "Energía gráfica: bordes gruesos, sombras duras y color.",
    suggestion: { paletteId: "lavanda", fontId: "amigable" },
    hero: "formas", frame: "tarjeta", catalog: "cuadricula", card: "contorno", nav: "pildoras",
    rhythm: ["medio", "normal", "redondo", "grande", "1/1", "puntos"],
  }),
  layout({
    id: "catalogo", siteType: "tienda", name: "Catálogo",
    description: "Organizada por capítulos: una fila por categoría.",
    suggestion: { paletteId: "oliva", fontId: "editorial" },
    hero: "banda", frame: "nota", catalog: "capitulos", card: "pie", nav: "subrayada",
    rhythm: ["ancho", "amplio", "suave", "grande", "4/5", "ninguna"],
  }),
  layout({
    id: "diario", siteType: "tienda", name: "Diario",
    description: "La compra de todos los días, sin vueltas.",
    suggestion: { paletteId: "girasol", fontId: "amigable" },
    hero: "banda", frame: "tarjeta", catalog: "cuadricula", card: "pie", nav: "segmentos",
    badges: { featured: false, lowStock: true }, stickyCart: true,
    rhythm: ["medio", "normal", "suave", "normal", "1/1", "ninguna"],
  }),
  layout({
    id: "puro", siteType: "tienda", name: "Puro",
    description: "El producto sin adornos.",
    suggestion: { paletteId: "pizarra", fontId: "moderna" },
    hero: "centrado", frame: "filete", catalog: "lista", card: "limpia", nav: "centrada",
    rhythm: ["ancho", "normal", "recto", "contenida", "1/1", "ninguna"],
  }),
];

const BY_ID = new Map(LAYOUTS.map((item) => [item.id, item]));

/** Disposición equivalente a cada una de las 3 de la versión anterior. */
export const LEGACY_TO_LAYOUT: Record<SiteType, Record<TemplateId, LayoutId>> = {
  landing: { alimentos: "raiz", artesania: "titular", servicios: "calma" },
  web: { alimentos: "hoja", artesania: "ciudad", servicios: "sobrio" },
  tienda: { alimentos: "mercado", artesania: "taller", servicios: "diario" },
};

export function layoutsFor(siteType: SiteType): Layout[] {
  return LAYOUTS.filter((item) => item.siteType === siteType);
}

export function getLayout(id: LayoutId): Layout {
  return BY_ID.get(id) ?? LAYOUTS[0];
}

/** El `layoutId` es válido para ese tipo de sitio. */
export function isLayoutFor(id: unknown, siteType: SiteType): id is LayoutId {
  return typeof id === "string" && BY_ID.get(id as LayoutId)?.siteType === siteType;
}

/** Disposición que usa el sitio: la elegida o, si falta, la equivalente de la versión anterior. */
export function layoutOf(site: Pick<Site, "layoutId" | "template" | "siteType">): Layout {
  if (isLayoutFor(site.layoutId, site.siteType)) return getLayout(site.layoutId);
  return getLayout(LEGACY_TO_LAYOUT[site.siteType][site.template] ?? LEGACY_TO_LAYOUT[site.siteType].alimentos);
}

/** Disposición de la versión anterior más parecida, para que `main` muestre algo cercano. */
export function legacyTemplateOf(id: LayoutId): TemplateId {
  const item = getLayout(id);
  const match = (Object.entries(LEGACY_TO_LAYOUT[item.siteType]) as [TemplateId, LayoutId][]).find(([, value]) => value === id);
  if (match) return match[0];
  if (item.catalog === "lista" || item.catalog === "tabla") return "servicios";
  if (item.catalog === "mosaico" || item.catalog === "vertical") return "artesania";
  return "alimentos";
}

/**
 * Al cambiar un sitio de tipo (crear una web desde la landing, por ejemplo), la disposición
 * pasa a la que ocupa el mismo lugar en el otro tipo.
 */
export function translateLayout(site: Pick<Site, "layoutId" | "template" | "siteType">, siteType: SiteType): LayoutId {
  if (site.siteType === siteType) return layoutOf(site).id;
  return LEGACY_TO_LAYOUT[siteType][legacyTemplateOf(layoutOf(site).id)];
}

// Ancho máximo del contenido: en pantallas grandes la página crece (las tarjetas conservan su relleno).
const MAX_WIDTH = { angosto: "1120px", medio: "1400px", ancho: "1600px" };
const SECTION_GAP = { junto: "1em", normal: "1.75em", amplio: "3.5em" };
const CARD_RADIUS = { recto: "0", suave: "0.75em", redondo: "1.5em" };
const HEADING_SCALE = { contenida: "1", normal: "1.15", grande: "1.4", enorme: "1.9" };

/** Variables de estructura: van en el contenedor del sitio, junto a las de `themeStyle()`. */
export function layoutStyle(item: Layout): CSSProperties {
  const { rhythm } = item;
  return {
    "--site-max-width": MAX_WIDTH[rhythm.maxWidth],
    "--site-section-gap": SECTION_GAP[rhythm.sectionGap],
    "--site-card-radius": CARD_RADIUS[rhythm.cardRadius],
    "--site-heading-scale": HEADING_SCALE[rhythm.headingScale],
    "--site-photo-ratio": rhythm.photoRatio.replace("/", " / "),
  } as CSSProperties;
}

/** «Combina bien con Bosque y Natural»: solo una sugerencia, nunca se aplica sola. */
export function suggestionText(item: Layout): string {
  return `Combina bien con la paleta ${getPalette(item.suggestion.paletteId).name} y la tipografía ${getFont(item.suggestion.fontId).name}`;
}
