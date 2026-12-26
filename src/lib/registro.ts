import { SAMPLE_SITE } from "@/data/sample-site";
import { getCategory, getPlan, getTemplate, practiceLabels, type CreationGoal } from "@/lib/catalog";
import { slugify } from "@/lib/site";
import type { PlanId, Site, SiteType, TemplateId } from "@/lib/types";

/** Datos que el comercio llena en "Inicia tu registro". */
export interface RegistroData {
  nombre: string;
  categoria: string;
  ciudad: string;
  whatsapp: string;
  correo: string;
  contrasena: string;

  tipoPersona: "natural" | "empresa";
  tipoDocumento: string;
  numeroDocumento: string;
  titular: string;
  rut: string;

  practicas: string[];
  historia: string;

  objetivo: CreationGoal;
  rangoProductos: string;

  tipoSitio: SiteType;
  plantilla: TemplateId;

  correoAcceso: string;
  contrasenaAcceso: string;
  confirmarContrasena: string;
  codigo: string;
  aceptaTerminos: boolean;
  autorizaDatos: boolean;
  declaraPracticas: boolean;
  recibeNovedades: boolean;

  plan: PlanId;
  pagoAnual: boolean;
}

export function initialRegistro(plan: PlanId = "semilla"): RegistroData {
  return {
    nombre: "",
    categoria: "",
    ciudad: "",
    whatsapp: "",
    correo: "",
    contrasena: "",
    tipoPersona: "natural",
    tipoDocumento: "Cédula de ciudadanía",
    numeroDocumento: "",
    titular: "",
    rut: "",
    practicas: ["ingredientes-naturales", "sin-quimicos", "empaques-reutilizables"],
    historia: "",
    objetivo: "catalogo",
    rangoProductos: "Entre 10 y 50",
    tipoSitio: "landing",
    plantilla: "alimentos",
    correoAcceso: "",
    contrasenaAcceso: "",
    confirmarContrasena: "",
    codigo: "",
    aceptaTerminos: false,
    autorizaDatos: false,
    declaraPracticas: false,
    recibeNovedades: false,
    plan,
    pagoAnual: false,
  };
}

export const REGISTRO_STEPS = [
  "Información básica de tu negocio",
  "Información legal",
  "Enfoque y prácticas del negocio",
  "¿Qué deseas crear en Hubanti?",
  "Tipo de sitio web",
  "Acceso y condiciones",
  "Elige tu plan",
] as const;

export type Errors = Partial<Record<keyof RegistroData, string>>;

const digits = (value: string) => value.replace(/\D/g, "");

/** Valida un paso (1 a 7). Devuelve los errores por campo. */
export function validateStep(step: number, data: RegistroData): Errors {
  const errors: Errors = {};
  if (step === 1) {
    if (!data.nombre.trim()) errors.nombre = "Escribe el nombre de tu emprendimiento.";
    if (!data.categoria) errors.categoria = "Elige una categoría.";
    if (!data.ciudad.trim()) errors.ciudad = "Escribe tu ciudad.";
    if (digits(data.whatsapp).length < 10) errors.whatsapp = "Escribe un celular de 10 dígitos.";
    if (!/^\S+@\S+\.\S+$/.test(data.correo)) errors.correo = "Escribe un correo válido.";
    if (data.contrasena.length < 8 || !/\d/.test(data.contrasena) || !/[a-zA-Z]/.test(data.contrasena)) {
      errors.contrasena = "Mínimo 8 caracteres, con letras y números.";
    }
  }
  if (step === 2) {
    if (!data.numeroDocumento.trim()) errors.numeroDocumento = "Escribe el número de documento.";
    if (!data.titular.trim()) errors.titular = "Escribe el nombre del titular.";
  }
  if (step === 6) {
    if (!/^\S+@\S+\.\S+$/.test(data.correoAcceso)) errors.correoAcceso = "Escribe un correo válido.";
    if (data.contrasenaAcceso.length < 8) errors.contrasenaAcceso = "Mínimo 8 caracteres.";
    if (data.confirmarContrasena !== data.contrasenaAcceso) errors.confirmarContrasena = "Las contraseñas no coinciden.";
    if (digits(data.codigo).length !== 6) errors.codigo = "El código tiene 6 dígitos.";
    if (!data.aceptaTerminos || !data.autorizaDatos || !data.declaraPracticas) {
      errors.aceptaTerminos = "Para terminar, acepta las tres condiciones marcadas.";
    }
  }
  return errors;
}

/** Resúmenes de una línea para la revisión final. */
export function reviewSummaries(data: RegistroData): string[] {
  const plan = getPlan(data.plan);
  return [
    [data.nombre, data.categoria && getCategory(data.categoria).name, data.ciudad, data.whatsapp && `+57 ${data.whatsapp}`]
      .filter(Boolean)
      .join(" · "),
    `${data.tipoPersona === "natural" ? "Persona natural" : "Empresa o asociación"} · ${
      data.tipoDocumento === "Cédula de ciudadanía" ? "CC" : data.tipoDocumento
    } ${data.numeroDocumento}`,
    practiceLabels(data.practicas).join(", ") || "Sin prácticas marcadas",
    { landing: "Landing informativa", catalogo: "Catálogo de productos", tienda: "Tienda en línea" }[data.objetivo],
    `${data.tipoSitio === "landing" ? "Landing" : "Web completa"} · Plantilla ${getTemplate(data.plantilla).name}`,
    `${data.correoAcceso} · Condiciones aceptadas`,
    plan.monthly === 0 ? `${plan.name} (gratis)` : `${plan.name}${data.pagoAnual ? " (anual)" : " (mensual)"}`,
  ];
}

/** Crea la página del comercio a partir del registro (queda en borrador). */
export function siteFromRegistro(data: RegistroData): Site {
  const whatsapp = digits(data.whatsapp);
  return {
    ...SAMPLE_SITE,
    id: slugify(data.nombre) || "mi-negocio",
    slug: slugify(data.nombre) || "mi-negocio",
    plan: data.plan,
    template: data.plantilla,
    siteType: data.tipoSitio,
    status: "borrador",
    updatedAt: new Date().toISOString().slice(0, 10),
    profile: {
      ...SAMPLE_SITE.profile,
      name: data.nombre.trim(),
      categoryId: data.categoria || "alimentos",
      city: data.ciudad.trim(),
      whatsapp,
      bio: "",
    },
    practiceIds: data.practicas,
    practices: { note: "" },
    contact: {
      ...SAMPLE_SITE.contact,
      whatsapp,
      whatsappVerified: false,
      instagram: "",
      facebook: "",
      address: data.ciudad.trim(),
      schedule: "",
    },
    products: [],
    sections: SAMPLE_SITE.sections.map((section) =>
      section.type === "historia" ? { ...section, body: data.historia.trim() } : section,
    ),
  };
}
