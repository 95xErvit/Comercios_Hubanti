import data from "@/data/colombia.json";

/**
 * Departamentos y municipios de Colombia (DIVIPOLA del DANE, datos.gov.co).
 * Ordenados alfabéticamente; Bogotá D.C. aparece como departamento y ciudad.
 */
export interface Municipio {
  id: string;
  nombre: string;
}

export interface Departamento {
  id: string;
  nombre: string;
  ciudades: Municipio[];
}

export const DEPARTAMENTOS = data as Departamento[];

export function ciudadesDe(departamento: string): Municipio[] {
  return DEPARTAMENTOS.find((item) => item.nombre === departamento)?.ciudades ?? [];
}
