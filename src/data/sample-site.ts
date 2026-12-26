import type { Product, Site } from "@/lib/types";

/**
 * Datos de ejemplo: el comercio que se ve en los wireframes del Figma.
 * Cuando exista el backend, esto llega desde la API.
 */

const productNames: [string, number, string, string[]][] = [
  ["Miel de abejas 500 g", 25000, "Miel cruda de flores de la vereda, sin calentar ni filtrar.", ["produccion-local", "ingredientes-naturales"]],
  ["Canasta de verduras", 38000, "Selección semanal de verduras recién cosechadas.", ["produccion-local", "sin-quimicos"]],
  ["Huevos campesinos x 30", 21000, "Gallinas libres alimentadas con maíz de la huerta.", ["produccion-local"]],
  ["Aromáticas secas", 12000, "Mezcla de hierbabuena, cidrón y manzanilla.", ["ingredientes-naturales", "empaques-reutilizables"]],
  ["Mermelada de mora", 16000, "Hecha con mora de castilla y panela.", ["ingredientes-naturales"]],
  ["Tomate chonto 2 kg", 9000, "Tomate maduro en rama, ideal para salsas.", ["sin-quimicos"]],
  ["Lechugas mixtas", 7000, "Crespa, romana y morada.", ["sin-quimicos", "produccion-local"]],
  ["Compost para huerta 5 kg", 18000, "Abono orgánico de nuestra compostera.", ["materiales-reciclados"]],
  ["Queso campesino", 15000, "Elaborado por familias vecinas de la vereda.", ["proveedores-locales"]],
  ["Granola artesanal", 22000, "Avena, miel y frutos secos tostados en horno de leña.", ["ingredientes-naturales"]],
  ["Plántulas de aromáticas", 6000, "Para empezar tu propia huerta en casa.", ["produccion-local"]],
  ["Kit huerta en casa", 45000, "Semillas, compost y guía paso a paso.", ["educacion-talleres"]],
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
}));

export const SAMPLE_SITE: Site = {
  id: "huerta-la-esperanza",
  slug: "huerta-la-esperanza",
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
    instagram: "@huertalaesperanza",
    facebook: "facebook.com/huertalaesperanza",
    address: "Vereda La Esperanza, Bogotá",
    schedule: "Lunes a sábado, 8 a.m. a 5 p.m.",
    floatingWhatsapp: true,
    showMap: false,
  },
  products,
  pages: [
    { id: "page-inicio", name: "Inicio", starter: "inicio", showInMenu: true },
    { id: "page-tienda", name: "Tienda", starter: "tienda", showInMenu: true },
    { id: "page-historia", name: "Nuestra historia", starter: "historia", showInMenu: true },
    { id: "page-contacto", name: "Contacto", starter: "contacto", showInMenu: true },
  ],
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
    {
      id: "sec-contacto",
      type: "contacto",
      pageId: "page-inicio",
      visible: true,
      title: "Contacto y WhatsApp",
      body: "",
      image: "",
    },
  ],
  style: {
    paletteId: "tierra",
    fontId: "moderna",
    textSize: "normal",
    buttonShape: "suave",
  },
};
