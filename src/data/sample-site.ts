import { getPlan } from "@/lib/catalog";
import type { Account, PlanId, Product, ProductCategory, Site, SitePage, SiteType } from "@/lib/types";

/**
 * Datos de ejemplo: el comercio que se ve en los wireframes del Figma, con sus tres sitios
 * (landing, web y tienda) y una cuenta de ejemplo por plan.
 * Cuando exista el backend, esto llega desde la API.
 */

/** Categorías de ejemplo de la tienda. */
export const SAMPLE_CATEGORIES: ProductCategory[] = [
  { id: "cat-despensa", name: "Despensa" },
  { id: "cat-frescos", name: "Frescos de la huerta" },
  { id: "cat-huerta", name: "Huerta en casa" },
];

const productNames: [string, number, string, string[], string][] = [
  ["Miel de abejas 500 g", 25000, "Miel cruda de flores de la vereda, sin calentar ni filtrar.", ["produccion-local", "ingredientes-naturales"], "cat-despensa"],
  ["Canasta de verduras", 38000, "Selección semanal de verduras recién cosechadas.", ["produccion-local", "sin-quimicos"], "cat-frescos"],
  ["Huevos campesinos x 30", 21000, "Gallinas libres alimentadas con maíz de la huerta.", ["produccion-local"], "cat-frescos"],
  ["Aromáticas secas", 12000, "Mezcla de hierbabuena, cidrón y manzanilla.", ["ingredientes-naturales", "empaques-reutilizables"], "cat-despensa"],
  ["Mermelada de mora", 16000, "Hecha con mora de castilla y panela.", ["ingredientes-naturales"], "cat-despensa"],
  ["Tomate chonto 2 kg", 9000, "Tomate maduro en rama, ideal para salsas.", ["sin-quimicos"], "cat-frescos"],
  ["Lechugas mixtas", 7000, "Crespa, romana y morada.", ["sin-quimicos", "produccion-local"], "cat-frescos"],
  ["Compost para huerta 5 kg", 18000, "Abono orgánico de nuestra compostera.", ["materiales-reciclados"], "cat-huerta"],
  ["Queso campesino", 15000, "Elaborado por familias vecinas de la vereda.", ["proveedores-locales"], "cat-frescos"],
  ["Granola artesanal", 22000, "Avena, miel y frutos secos tostados en horno de leña.", ["ingredientes-naturales"], "cat-despensa"],
  ["Plántulas de aromáticas", 6000, "Para empezar tu propia huerta en casa.", ["produccion-local"], "cat-huerta"],
  ["Kit huerta en casa", 45000, "Semillas, compost y guía paso a paso.", ["educacion-talleres"], "cat-huerta"],
];

const products: Product[] = productNames.map(([name, price, description, practiceIds], index) => ({
  id: `prod-${index + 1}`,
  name,
  price,
  stock: 20,
  description,
  practiceIds,
  featured: index < 3,
  visible: true,
  photos: [],
  categoryId: "",
}));

/** Páginas con las que empieza cada tipo de sitio. */
export function starterPages(type: SiteType): SitePage[] {
  const home: SitePage = { id: "page-inicio", name: "Inicio", starter: "inicio", showInMenu: true };
  if (type === "landing") return [home];
  return [
    home,
    { id: "page-productos", name: "Productos", starter: "productos", showInMenu: true },
    { id: "page-historia", name: "Nuestra historia", starter: "historia", showInMenu: true },
    { id: "page-contacto", name: "Contacto", starter: "contacto", showInMenu: true },
  ];
}

/** Sitio web del ejemplo (plan Crece). Los otros dos tipos se derivan de este. */
export const SAMPLE_SITE: Site = {
  id: "site-web",
  slug: "huerta-la-esperanza-web",
  plan: "crece",
  template: "alimentos",
  siteType: "web",
  status: "borrador",
  updatedAt: "2026-12-18",
  profile: {
    name: "Huerta La Esperanza",
    categoryId: "alimentos",
    city: "Bogotá",
    whatsapp: "3000000000",
    bio: "Alimentos frescos sin químicos, de nuestra huerta a tu mesa",
    coverImage: "",
    logoImage: "",
  },
  practiceIds: [
    "produccion-local",
    "empaques-reutilizables",
    "ingredientes-naturales",
    "mujeres-comunidades",
  ],
  practices: {
    note: "Compostamos todo lo que sobra de la cosecha y trabajamos con mujeres de la vereda.",
  },
  productsSettings: {
    homeCount: 6,
    showPrices: true,
    whatsappButton: true,
  },
  contact: {
    whatsapp: "3000000000",
    whatsappVerified: false,
    autoMessage: "¡Hola! Quiero hacer un pedido",
    socials: [
      { id: "red-instagram", network: "instagram", url: "https://instagram.com/huertalaesperanza" },
      { id: "red-facebook", network: "facebook", url: "https://facebook.com/huertalaesperanza" },
    ],
    address: "Vereda La Esperanza, Bogotá",
    schedule: "Lunes a sábado, 8 a.m. a 5 p.m.",
    floatingWhatsapp: true,
    showMap: false,
  },
  footer: {
    showMenu: true,
    legal: [
      { id: "doc-terminos", title: "Términos y condiciones", fileName: "" },
      { id: "doc-datos", title: "Política de tratamiento de datos", fileName: "" },
    ],
  },
  products,
  categories: [],
  commerce: { onlinePayments: false, melonn: false },
  pages: starterPages("web"),
  sections: [
    {
      id: "sec-historia",
      type: "historia",
      pageId: "page-inicio",
      visible: true,
      title: "Nuestra historia",
      body: "Empezamos en 2019 cultivando sin químicos en la vereda La Esperanza. Hoy somos 6 familias que llevan alimentos frescos a tu mesa.",
      image: "",
    },
    {
      id: "sec-productos",
      type: "productos",
      pageId: "page-inicio",
      visible: true,
      title: "Productos",
      body: "",
      image: "",
    },
    {
      id: "sec-practicas",
      type: "practicas",
      pageId: "page-inicio",
      visible: true,
      title: "Lo que hacemos por ti y por el planeta",
      body: "",
      image: "",
    },
  ],
  style: {
    paletteId: "tierra",
    fontId: "moderna",
    textSize: "normal",
    buttonShape: "suave",
    footerId: "columnas",
  },
};

/** Sufijo de la dirección de cada tipo de sitio: hubanti.co/<negocio>, /<negocio>-web, /<negocio>-tienda. */
export function siteSlug(base: string, type: SiteType): string {
  return type === "landing" ? base : `${base}-${type}`;
}

/**
 * Crea un sitio de otro tipo a partir de uno existente: conserva perfil, estilo, contacto,
 * prácticas, secciones y productos, y arma las páginas que le corresponden.
 */
export function deriveSite(base: Site, type: SiteType, baseSlug: string): Site {
  const tienda = type === "tienda";
  const landing = type === "landing";
  // Las secciones propias de otras pestañas no aplican; las principales pasan a Inicio.
  const sections = base.sections
    .filter((section) => ["historia", "productos", "practicas"].includes(section.type) || section.pageId === "page-inicio")
    .filter((section) => !landing || section.type !== "productos")
    .map((section) => ({ ...section, pageId: "page-inicio" }));
  // Al pasar de una landing a una web o tienda, se agrega la sección de productos.
  const productsSection = SAMPLE_SITE.sections.find((section) => section.type === "productos");
  if (!landing && productsSection && !sections.some((section) => section.type === "productos")) {
    sections.splice(1, 0, productsSection);
  }
  return {
    ...base,
    id: `site-${type}`,
    slug: siteSlug(baseSlug, type),
    siteType: type,
    status: "borrador",
    pages: starterPages(type),
    sections,
    categories: tienda ? base.categories : [],
    // La landing no tiene productos.
    products: landing ? [] : base.products.map((product) => ({ ...product, categoryId: tienda ? product.categoryId : "" })),
    commerce: tienda ? base.commerce : { onlinePayments: false, melonn: false },
  };
}

const SAMPLE_BASE_SLUG = "huerta-la-esperanza";

/** Los tres sitios de ejemplo del comercio. */
export const SAMPLE_SITES: Record<SiteType, Site> = {
  landing: deriveSite(SAMPLE_SITE, "landing", SAMPLE_BASE_SLUG),
  web: SAMPLE_SITE,
  tienda: {
    ...deriveSite(SAMPLE_SITE, "tienda", SAMPLE_BASE_SLUG),
    categories: SAMPLE_CATEGORIES,
    products: products.map((product, index) => ({ ...product, categoryId: productNames[index][4] })),
    commerce: { onlinePayments: true, melonn: false },
  },
};

/** Cuenta de ejemplo de cada plan (ver README: /admin?demo=semilla|crece|florece). */
export function sampleAccount(plan: PlanId): Account {
  const sites = getPlan(plan).sites.map((type) => ({ ...SAMPLE_SITES[type], plan }));
  return { plan, activeSiteId: sites[sites.length - 1].id, sites };
}

export function sampleSiteBySlug(slug: string): Site | null {
  return Object.values(SAMPLE_SITES).find((site) => site.slug === slug) ?? null;
}
