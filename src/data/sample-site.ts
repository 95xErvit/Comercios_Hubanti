import { getPlan } from "@/lib/catalog";
import { translateLayout } from "@/lib/layouts";
import type { Account, CommerceSettings, Owner, PlanId, Product, ProductCategory, Section, Site, SitePage, SiteType } from "@/lib/types";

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

/** Ventas de una web o landing: sin carrito; los pedidos llegan por WhatsApp. */
export const NO_COMMERCE: CommerceSettings = {
  cart: false,
  onlinePayments: false,
  paymentMethods: [],
  whatsappButton: true,
  minOrder: 0,
  maxUnits: 10,
  shippingCost: 0,
  freeShippingFrom: 0,
  melonn: false,
};

/** Ventas con las que empieza una tienda nueva (6.2 Configurar ventas del Figma). */
export const STORE_COMMERCE: CommerceSettings = {
  cart: true,
  onlinePayments: true,
  paymentMethods: ["tarjeta", "pse", "nequi"],
  whatsappButton: false,
  minOrder: 20000,
  maxUnits: 10,
  shippingCost: 8000,
  freeShippingFrom: 120000,
  melonn: false,
};

const section = (id: string, type: Section["type"], title: string, extra: Partial<Section> = {}): Section => ({
  id,
  type,
  pageId: "page-inicio",
  visible: true,
  title,
  body: "",
  image: "",
  ...extra,
});

/** Secciones del ejemplo, en el orden del Figma (2.3 Editor · Landing). */
const SAMPLE_SECTIONS: Section[] = [
  section("sec-historia", "historia", "Nuestra historia", {
    body: "Empezamos en 2019 cultivando sin químicos en la vereda La Esperanza. Hoy somos 6 familias que llevan alimentos frescos a tu mesa.",
    data: {
      mission: {
        text: "Llevar alimentos frescos y sin químicos de nuestra huerta a la mesa de las familias de Bogotá, con precios justos para quienes cultivan.",
        image: "",
        visible: true,
      },
      vision: {
        text: "Ser en 2030 la red de huertas campesinas más querida de la sabana, con 20 familias viviendo dignamente del campo.",
        image: "",
        visible: true,
      },
      values: {
        visible: true,
        items: [
          { id: "valor-1", name: "Respeto por la tierra", description: "Cultivamos sin químicos" },
          { id: "valor-2", name: "Comercio justo", description: "Pagamos precios dignos" },
          { id: "valor-3", name: "Cercanía", description: "Te atendemos por WhatsApp" },
        ],
      },
    },
  }),
  section("sec-productos", "productos", "Productos"),
  section("sec-galeria", "galeria", "Galería de fotos"),
  section("sec-resenas", "resenas", "Reseñas", {
    data: {
      reviews: [
        { id: "resena-1", name: "Marta G.", stars: 5, text: "Las verduras llegan fresquísimas y bien empacadas. Ya llevo un año pidiendo cada semana.", visible: true },
        { id: "resena-2", name: "Luis R.", stars: 5, text: "La miel es buenísima y responden rápido por WhatsApp.", visible: true },
        { id: "resena-3", name: "Ana R.", stars: 4, text: "Me encanta saber de dónde viene lo que como. Los huevos son otra cosa.", visible: true },
      ],
    },
  }),
  section("sec-preguntas", "preguntas", "Preguntas frecuentes", {
    data: {
      faqs: [
        { id: "faq-1", question: "¿Hacen envíos a domicilio?", answer: "Sí, en Bogotá y municipios cercanos. Coordinamos por WhatsApp." },
        { id: "faq-2", question: "¿Cómo pago mi pedido?", answer: "Transferencia, Nequi o en efectivo." },
        { id: "faq-3", question: "¿Sus productos tienen químicos?", answer: "No. Cultivamos con abonos de nuestra compostera y control natural de plagas." },
      ],
    },
  }),
  section("sec-practicas", "practicas", "Lo que hacemos por ti y por el planeta"),
  section("sec-ubicacion", "ubicacion", "Ubicación", {
    data: {
      location: {
        mode: "fisico",
        address: "Vereda La Esperanza, km 3",
        city: "Bogotá",
        schedule: "Lunes a sábado, 8 a.m. a 5 p.m.",
        zones: ["Bogotá", "Chía", "Cajicá"],
      },
    },
  }),
  section("sec-aliados", "aliados", "Aliados", {
    visible: false,
    data: {
      allies: [
        { id: "aliado-1", name: "Mercado campesino", logo: "", url: "" },
        { id: "aliado-2", name: "Fundación Semilla", logo: "", url: "" },
        { id: "aliado-3", name: "Red de huertas", logo: "", url: "" },
      ],
    },
  }),
  section("sec-equipo", "equipo", "Equipo", {
    data: {
      team: [
        { id: "persona-1", name: "Rosa M.", role: "Fundadora", photo: "" },
        { id: "persona-2", name: "Jorge M.", role: "Cultivo", photo: "" },
        { id: "persona-3", name: "Daniela P.", role: "Ventas", photo: "" },
        { id: "persona-4", name: "Camilo R.", role: "Entregas", photo: "" },
      ],
    },
  }),
];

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
  commerce: NO_COMMERCE,
  pages: starterPages("web"),
  sections: SAMPLE_SECTIONS,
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
    // La disposición pasa a la que ocupa el mismo lugar en el otro tipo de sitio.
    layoutId: translateLayout(base, type),
    status: "borrador",
    pages: starterPages(type),
    sections,
    categories: tienda ? base.categories : [],
    // La landing no tiene productos.
    products: landing ? [] : base.products.map((product) => ({ ...product, categoryId: tienda ? product.categoryId : "" })),
    // Una tienda nueva empieza con carrito y pagos en línea; la web y la landing, sin carrito.
    commerce: tienda ? (base.siteType === "tienda" ? base.commerce : STORE_COMMERCE) : NO_COMMERCE,
    label: undefined,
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
    commerce: STORE_COMMERCE,
  },
};

/** Cuenta de ejemplo de cada plan (ver README: /admin?demo=semilla|crece|florece). */
/** Dueña de la cuenta de ejemplo. */
export const SAMPLE_OWNER: Owner = {
  photo: "",
  firstName: "Rosa",
  lastName: "Martínez",
  nickname: "Rosa",
  birthDate: "1984-05-12",
  phone: "3000000000",
  email: "hola@huertalaesperanza.co",
  loginEmail: "hola@huertalaesperanza.co",
};

export function sampleAccount(plan: PlanId): Account {
  const sites = getPlan(plan).sites.map((type) => ({ ...SAMPLE_SITES[type], plan }));
  return { owner: SAMPLE_OWNER, plan, activeSiteId: sites[sites.length - 1].id, sites };
}

export function sampleSiteBySlug(slug: string): Site | null {
  return Object.values(SAMPLE_SITES).find((site) => site.slug === slug) ?? null;
}
