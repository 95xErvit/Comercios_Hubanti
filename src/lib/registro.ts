import { deriveSite, SAMPLE_SITE } from "@/data/sample-site";
import { getCategory, getPlan, practiceLabels, planTrialLabel, templateForCategory, type CreationGoal } from "@/lib/catalog";
import { formatPlanPrice } from "@/lib/format";
import { slugify } from "@/lib/site";
import type { Account, PlanId, Site } from "@/lib/types";

/** Datos que el comercio llena en "Inicia tu registro". */
export interface RegistroData {
  nombre: string;
  categoria: string;
  departamento: string;
  ciudad: string;
  whatsapp: string;
  correo: string;

  tipoPersona: "natural" | "empresa";
  tipoDocumento: string;
  numeroDocumento: string;
  titular: string;
  rut: string;

  practicas: string[];
  historia: string;

  objetivo: CreationGoal;
  rangoProductos: string;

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
    departamento: "",
    ciudad: "",
    whatsapp: "",
    correo: "",
    tipoPersona: "natural",
    tipoDocumento: "Cédula de ciudadanía",
    numeroDocumento: "",
    titular: "",
    rut: "",
    practicas: ["ingredientes-naturales", "sin-quimicos", "empaques-reutilizables"],
    historia: "",
    objetivo: "catalogo",
    rangoProductos: "Entre 10 y 50",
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
  "Acceso y condiciones",
  "Elige tu plan",
] as const;

export type Errors = Partial<Record<keyof RegistroData, string>>;

const digits = (value: string) => value.replace(/\D/g, "");

/** Paso de la revisión final (después del último paso). */
export const REVIEW_STEP = REGISTRO_STEPS.length + 1;

/** Valida un paso (1 a 6). Devuelve los errores por campo. */
export function validateStep(step: number, data: RegistroData): Errors {
  const errors: Errors = {};
  if (step === 1) {
    if (!data.nombre.trim()) errors.nombre = "Escribe el nombre de tu emprendimiento.";
    if (!data.categoria) errors.categoria = "Elige una categoría.";
    if (!data.departamento) errors.departamento = "Elige tu departamento.";
    if (!data.ciudad) errors.ciudad = data.departamento ? "Elige tu ciudad o municipio." : "Primero elige el departamento.";
    if (digits(data.whatsapp).length < 10) errors.whatsapp = "Escribe un celular de 10 dígitos.";
    if (!/^\S+@\S+\.\S+$/.test(data.correo)) errors.correo = "Escribe un correo válido.";
  }
  if (step === 2) {
    if (!data.numeroDocumento.trim()) errors.numeroDocumento = "Escribe el número de documento.";
    if (!data.titular.trim()) errors.titular = "Escribe el nombre del titular.";
  }
  if (step === 5) {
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
  return [
    [
      data.nombre,
      data.categoria && getCategory(data.categoria).name,
      cityLine(data),
      data.whatsapp && `+57 ${data.whatsapp}`,
    ]
      .filter(Boolean)
      .join(" · "),
    `${data.tipoPersona === "natural" ? "Persona natural" : "Empresa o asociación"} · ${
      data.tipoDocumento === "Cédula de ciudadanía" ? "CC" : data.tipoDocumento
    } ${data.numeroDocumento}`,
    practiceLabels(data.practicas).join(", ") || "Sin prácticas marcadas",
    `${{ landing: "Landing informativa", catalogo: "Catálogo de productos", tienda: "Tienda en línea" }[data.objetivo]} · ${data.rangoProductos} productos`,
    `${data.correoAcceso} · Condiciones aceptadas`,
    planSummary(data),
  ];
}

/** "Ibagué, Tolima" (Bogotá D.C. solo una vez). */
export function cityLine(data: Pick<RegistroData, "ciudad" | "departamento">): string {
  if (!data.ciudad) return data.departamento;
  return data.ciudad === data.departamento || !data.departamento ? data.ciudad : `${data.ciudad}, ${data.departamento}`;
}

/** "Semilla · Gratis por 3 meses, luego $19.900 COP/mes" */
export function planSummary(data: Pick<RegistroData, "plan" | "pagoAnual">): string {
  const plan = getPlan(data.plan);
  const price = `${formatPlanPrice(data.pagoAnual ? plan.yearly : plan.monthly)} COP/${data.pagoAnual ? "año" : "mes"}`;
  const trial = planTrialLabel(plan);
  return trial ? `${plan.name} · ${trial}, luego ${price}` : `${plan.name} · ${price}`;
}

/**
 * Crea la cuenta del comercio a partir del registro: la landing con sus datos y, según el plan,
 * la web y la tienda con el mismo perfil. Todo queda en borrador.
 */
export function accountFromRegistro(data: RegistroData): Account {
  const whatsapp = digits(data.whatsapp);
  const slug = slugify(data.nombre) || "mi-negocio";
  const base: Site = {
    ...SAMPLE_SITE,
    plan: data.plan,
    template: templateForCategory(data.categoria),
    status: "borrador",
    updatedAt: new Date().toISOString().slice(0, 10),
    profile: {
      ...SAMPLE_SITE.profile,
      name: data.nombre.trim(),
      categoryId: data.categoria || "alimentos",
      city: data.ciudad,
      whatsapp,
      bio: "",
    },
    practiceIds: data.practicas,
    practices: { note: "" },
    contact: {
      ...SAMPLE_SITE.contact,
      whatsapp,
      whatsappVerified: false,
      socials: [],
      address: cityLine(data),
      schedule: "",
    },
    products: [],
    sections: SAMPLE_SITE.sections.map((section) =>
      section.type === "historia" ? { ...section, body: data.historia.trim() } : section,
    ),
  };
  const sites = getPlan(data.plan).sites.map((type) => deriveSite(base, type, slug));
  // El titular del documento es quien administra la cuenta ("Mi perfil").
  const [firstName = "", ...rest] = data.titular.trim().split(/\s+/);
  const owner = {
    photo: "",
    firstName,
    lastName: rest.join(" "),
    nickname: firstName,
    birthDate: "",
    phone: whatsapp,
    email: data.correo.trim(),
    loginEmail: data.correoAcceso.trim() || data.correo.trim(),
  };
  return { owner, plan: data.plan, activeSiteId: sites[0].id, sites };
}
