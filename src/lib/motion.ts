import type { CSSProperties } from "react";

/** Retraso de entrada por scroll (ver ScrollReveal) para escalonar elementos, en milisegundos. */
export function retraso(ms: number): CSSProperties {
  return { "--retraso": `${ms}ms` } as CSSProperties;
}
