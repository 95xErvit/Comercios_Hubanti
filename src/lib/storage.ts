import type { Site } from "@/lib/types";

/**
 * Persistencia temporal en el navegador (localStorage) mientras no exista el backend:
 * - borrador: lo que el comercio está editando.
 * - publicado: la última versión que publicó (la que ven sus clientes).
 */

const DRAFT_KEY = "hubanti:comercio:borrador";
const PUBLISHED_KEY = "hubanti:comercio:publicado";
const FLAGS_KEY = "hubanti:comercio:avisos";

function read<T>(key: string): T | null {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function write(key: string, value: unknown): boolean {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    // Cuota llena o modo privado: el cambio sigue en memoria.
    return false;
  }
}

export const loadDraft = () => read<Site>(DRAFT_KEY);
export const saveDraft = (site: Site) => write(DRAFT_KEY, site);

export const loadPublished = () => read<Site>(PUBLISHED_KEY);
export const savePublished = (site: Site) => write(PUBLISHED_KEY, site);

/** Avisos que el comercio ya cerró y pasos que ya revisó. */
export interface PanelFlags {
  dismissed: string[];
  practicesReviewed: boolean;
}

export function loadFlags(): PanelFlags {
  return read<PanelFlags>(FLAGS_KEY) ?? { dismissed: [], practicesReviewed: false };
}

export const saveFlags = (flags: PanelFlags) => write(FLAGS_KEY, flags);
