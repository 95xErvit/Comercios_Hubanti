import type { CSSProperties } from "react";
import type { ButtonShapeId, FontId, PaletteId, SiteStyle, TextSizeId } from "@/lib/types";

/**
 * Estilos que el comercio elige para su página. Es el ÚNICO lugar donde viven colores
 * de los comercios: se elige una paleta por nombre, nunca se escriben colores.
 */

export interface PaletteColors {
  primary: string;
  onPrimary: string;
  secondary: string;
  /** Tono suave para etiquetas y marcadores de imagen. */
  soft: string;
  background: string;
  surface: string;
  text: string;
  muted: string;
  border: string;
}

export interface Palette {
  id: PaletteId;
  name: string;
  colors: PaletteColors;
}

export const PALETTES: Palette[] = [
  {
    id: "tierra",
    name: "Tierra",
    colors: {
      primary: "#8a4b2a",
      onPrimary: "#ffffff",
      secondary: "#5f6b3a",
      soft: "#efe2d6",
      background: "#faf6f1",
      surface: "#ffffff",
      text: "#2e211a",
      muted: "#6e5a4d",
      border: "#e6d9cc",
    },
  },
  {
    id: "bosque",
    name: "Bosque",
    colors: {
      primary: "#023b3f",
      onPrimary: "#ffffff",
      secondary: "#3f7d6b",
      soft: "#d7ece7",
      background: "#f4f7f5",
      surface: "#ffffff",
      text: "#1d2b28",
      muted: "#55655f",
      border: "#d9e3df",
    },
  },
  {
    id: "oceano",
    name: "Océano",
    colors: {
      primary: "#0f5f7a",
      onPrimary: "#ffffff",
      secondary: "#e37b9b",
      soft: "#dcecf1",
      background: "#f3f8fa",
      surface: "#ffffff",
      text: "#15303a",
      muted: "#55707a",
      border: "#d5e4ea",
    },
  },
];

export function getPalette(id: PaletteId): Palette {
  return PALETTES.find((palette) => palette.id === id) ?? PALETTES[0];
}

export interface FontOption {
  id: FontId;
  name: string;
  heading: string;
  body: string;
}

export const FONTS: FontOption[] = [
  { id: "moderna", name: "Moderna", heading: "var(--font-montserrat)", body: "var(--font-inter)" },
  { id: "clasica", name: "Clásica", heading: "var(--font-playfair)", body: "var(--font-lora)" },
  { id: "amigable", name: "Amigable", heading: "var(--font-nunito)", body: "var(--font-nunito)" },
];

export function getFont(id: FontId): FontOption {
  return FONTS.find((font) => font.id === id) ?? FONTS[0];
}

export const TEXT_SIZES: { id: TextSizeId; name: string; scale: number }[] = [
  { id: "pequeno", name: "Pequeño", scale: 0.92 },
  { id: "normal", name: "Normal", scale: 1 },
  { id: "grande", name: "Grande", scale: 1.1 },
];

export const BUTTON_SHAPES: { id: ButtonShapeId; name: string; radius: string }[] = [
  { id: "recto", name: "Recto", radius: "0px" },
  { id: "suave", name: "Suave", radius: "8px" },
  { id: "redondo", name: "Redondo", radius: "999px" },
];

/**
 * Convierte el estilo de un sitio en variables CSS. globals.css las expone como
 * utilidades: bg-site-primary, font-site-heading, rounded-site…
 * El tamaño del texto escala el font-size base: dentro de la página se usan unidades em.
 */
export function themeStyle(style: SiteStyle): CSSProperties {
  const colors = getPalette(style.paletteId).colors;
  const font = getFont(style.fontId);
  const scale = TEXT_SIZES.find((size) => size.id === style.textSize)?.scale ?? 1;
  const radius = BUTTON_SHAPES.find((shape) => shape.id === style.buttonShape)?.radius ?? "8px";

  return {
    "--site-primary": colors.primary,
    "--site-on-primary": colors.onPrimary,
    "--site-secondary": colors.secondary,
    "--site-soft": colors.soft,
    "--site-background": colors.background,
    "--site-surface": colors.surface,
    "--site-text": colors.text,
    "--site-muted": colors.muted,
    "--site-border": colors.border,
    "--site-font-heading": font.heading,
    "--site-font-body": font.body,
    "--site-radius": radius,
    fontSize: `${16 * scale}px`,
  } as CSSProperties;
}

/** Colores de muestra de una paleta (principal, secundario, suave, fondo). */
export function paletteSwatches(id: PaletteId): string[] {
  const { colors } = getPalette(id);
  return [colors.primary, colors.secondary, colors.soft, colors.background];
}
