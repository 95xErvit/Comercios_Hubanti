import type { CSSProperties } from "react";
import type { ButtonShapeId, CustomColors, FontId, FooterId, PaletteId, SiteStyle, TextSizeId } from "@/lib/types";

/**
 * Estilos que el comercio elige para su página. Es el ÚNICO lugar donde viven colores
 * de los comercios: se elige una paleta por nombre (o, en Florece, colores de la tabla), nunca se escriben colores.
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
  id: Exclude<PaletteId, "personalizada">;
  name: string;
  colors: PaletteColors;
}

const palette = (
  id: Palette["id"],
  name: string,
  [primary, secondary, soft, background, text, muted, border]: string[],
): Palette => ({ id, name, colors: { primary, onPrimary: "#ffffff", secondary, soft, background, surface: "#ffffff", text, muted, border } });

/** En orden: Semilla usa las 5 primeras; Crece y Florece, las 10. */
export const PALETTES: Palette[] = [
  palette("tierra", "Tierra", ["#8a4b2a", "#5f6b3a", "#efe2d6", "#faf6f1", "#2e211a", "#6e5a4d", "#e6d9cc"]),
  palette("bosque", "Bosque", ["#023b3f", "#3f7d6b", "#d7ece7", "#f4f7f5", "#1d2b28", "#55655f", "#d9e3df"]),
  palette("oceano", "Océano", ["#0f5f7a", "#e37b9b", "#dcecf1", "#f3f8fa", "#15303a", "#55707a", "#d5e4ea"]),
  palette("girasol", "Girasol", ["#8a5d00", "#3d5a80", "#f6ead0", "#fdf9f0", "#2d2410", "#6d5f43", "#eadfc6"]),
  palette("lavanda", "Lavanda", ["#5b4b8a", "#c2779a", "#e9e4f4", "#f8f6fc", "#241f33", "#625b77", "#e1dbee"]),
  palette("coral", "Coral", ["#b0443a", "#2f6f73", "#f8e1dc", "#fdf7f5", "#33201c", "#745a54", "#efd9d3"]),
  palette("pizarra", "Pizarra", ["#34495e", "#c9a227", "#e3e8ee", "#f5f7f9", "#1e2a36", "#5a6875", "#dbe1e7"]),
  palette("oliva", "Oliva", ["#556b2f", "#b5651d", "#e7ebd9", "#f8f9f3", "#252b19", "#5f6650", "#dfe3d0"]),
  palette("vino", "Vino", ["#7b2d43", "#c8a165", "#f2e0e5", "#fcf6f7", "#2e1820", "#6f5560", "#ecd8de"]),
  palette("cacao", "Cacao", ["#4e342e", "#d08c60", "#eee3dd", "#faf7f5", "#261a17", "#67554f", "#e6dbd6"]),
];

export function getPalette(id: PaletteId): Palette {
  return PALETTES.find((item) => item.id === id) ?? PALETTES[0];
}

/* ---------- Paleta personalizada (todos los planes) ---------- */

export interface ColorChoice {
  name: string;
  value: string;
}

/**
 * Colores sugeridos de la paleta personalizada: atajos debajo del selector libre.
 * El comercio puede elegir cualquier otro con el cuadro de color o escribiendo su código.
 */
export const COLOR_TABLE: Record<keyof CustomColors, ColorChoice[]> = {
  primary: [
    { name: "Terracota", value: "#a0482e" },
    { name: "Vino", value: "#7b2d43" },
    { name: "Índigo", value: "#3b3f8f" },
    { name: "Azul", value: "#1f5f99" },
    { name: "Petróleo", value: "#0f5f6a" },
    { name: "Pino", value: "#1f5c45" },
    { name: "Oliva", value: "#556b2f" },
    { name: "Grafito", value: "#33393f" },
  ],
  secondary: [
    { name: "Rosa", value: "#e37b9b" },
    { name: "Coral", value: "#e0735a" },
    { name: "Miel", value: "#d4a017" },
    { name: "Hoja", value: "#5d9c59" },
    { name: "Menta", value: "#4fa89a" },
    { name: "Cielo", value: "#4e9ad1" },
    { name: "Lila", value: "#9a7fc9" },
    { name: "Arena", value: "#c8a165" },
  ],
  background: [
    { name: "Blanco", value: "#ffffff" },
    { name: "Hueso", value: "#faf7f0" },
    { name: "Crema", value: "#fbf3e4" },
    { name: "Rosado", value: "#fcf2f3" },
    { name: "Lavanda", value: "#f6f3fb" },
    { name: "Celeste", value: "#f1f7fb" },
    { name: "Menta", value: "#f0f8f4" },
    { name: "Perla", value: "#f2f2f2" },
  ],
};

export const DEFAULT_CUSTOM_COLORS: CustomColors = {
  primary: COLOR_TABLE.primary[0].value,
  secondary: COLOR_TABLE.secondary[3].value,
  background: COLOR_TABLE.background[1].value,
};

/** "#abc", "abc", "#AABBCC" → "#aabbcc"; null si no es un color hex válido. */
export function normalizeHex(value: string): string | null {
  const raw = value.trim().replace(/^#/, "").toLowerCase();
  if (/^[0-9a-f]{3}$/.test(raw)) return `#${raw.split("").map((char) => char + char).join("")}`;
  if (/^[0-9a-f]{6}$/.test(raw)) return `#${raw}`;
  return null;
}

const channels = (hex: string) => [1, 3, 5].map((index) => parseInt(hex.slice(index, index + 2), 16));

/** Mezcla dos colores (#rrggbb). amount = 0 devuelve a, 1 devuelve b. */
function mix(a: string, b: string, amount: number): string {
  const [from, to] = [channels(a), channels(b)];
  return `#${from.map((value, index) => Math.round(value + (to[index] - value) * amount).toString(16).padStart(2, "0")).join("")}`;
}

/** Luminancia relativa (WCAG) de un color #rrggbb. */
function luminance(hex: string): number {
  const [r, g, b] = channels(hex).map((value) => {
    const c = value / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

/** Texto que se lee mejor encima de un color: blanco o casi negro. */
export function readableOn(color: string): string {
  return contrastRatio(color, "#ffffff") >= contrastRatio(color, "#1c1c1c") ? "#ffffff" : "#1c1c1c";
}

/** Tono (0–360), saturación y brillo (0–1) de un color #rrggbb. */
export interface Hsv {
  h: number;
  s: number;
  v: number;
}

export function hexToHsv(hex: string): Hsv {
  const [r, g, b] = channels(hex).map((value) => value / 255);
  const max = Math.max(r, g, b);
  const delta = max - Math.min(r, g, b);
  let h = 0;
  if (delta) {
    if (max === r) h = ((g - b) / delta) % 6;
    else if (max === g) h = (b - r) / delta + 2;
    else h = (r - g) / delta + 4;
  }
  return { h: (h * 60 + 360) % 360, s: max ? delta / max : 0, v: max };
}

export function hsvToHex({ h, s, v }: Hsv): string {
  const f = (n: number) => {
    const k = (n + h / 60) % 6;
    return v - v * s * Math.max(0, Math.min(k, 4 - k, 1));
  };
  return `#${[f(5), f(3), f(1)].map((value) => Math.round(value * 255).toString(16).padStart(2, "0")).join("")}`;
}

/** Completa una paleta a partir de los tres colores elegidos (suave, texto, bordes…). */
export function customPalette(colors: CustomColors): PaletteColors {
  // El texto se adapta al fondo: oscuro sobre fondos claros, claro sobre fondos oscuros.
  const darkBackground = readableOn(colors.background) === "#ffffff";
  const text = darkBackground ? mix(colors.primary, "#ffffff", 0.9) : mix(colors.primary, "#000000", 0.7);
  return {
    primary: colors.primary,
    onPrimary: readableOn(colors.primary),
    secondary: colors.secondary,
    soft: mix(colors.primary, colors.background, 0.86),
    background: colors.background,
    surface: darkBackground ? mix(colors.background, "#ffffff", 0.06) : colors.background === "#ffffff" ? mix(colors.primary, "#ffffff", 0.97) : "#ffffff",
    text,
    muted: mix(text, colors.background, 0.35),
    border: mix(colors.primary, colors.background, 0.82),
  };
}

/** Colores del sitio según su estilo (paleta con nombre o personalizada). */
export function paletteColors(style: SiteStyle): PaletteColors {
  if (style.paletteId === "personalizada") return customPalette(style.customColors ?? DEFAULT_CUSTOM_COLORS);
  return getPalette(style.paletteId).colors;
}

export interface FontOption {
  id: FontId;
  name: string;
  heading: string;
  body: string;
}

/** En orden: Semilla usa las 3 primeras; Crece, 5; Florece, las 10. */
export const FONTS: FontOption[] = [
  { id: "moderna", name: "Moderna", heading: "var(--font-montserrat)", body: "var(--font-inter)" },
  { id: "clasica", name: "Clásica", heading: "var(--font-playfair)", body: "var(--font-lora)" },
  { id: "amigable", name: "Amigable", heading: "var(--font-nunito)", body: "var(--font-nunito)" },
  { id: "editorial", name: "Editorial", heading: "var(--font-dm-serif)", body: "var(--font-dm-sans)" },
  { id: "contemporanea", name: "Contemporánea", heading: "var(--font-space-grotesk)", body: "var(--font-dm-sans)" },
  { id: "elegante", name: "Elegante", heading: "var(--font-cormorant)", body: "var(--font-lora)" },
  { id: "artesanal", name: "Artesanal", heading: "var(--font-caveat)", body: "var(--font-nunito)" },
  { id: "robusta", name: "Robusta", heading: "var(--font-oswald)", body: "var(--font-inter)" },
  { id: "suave", name: "Suave", heading: "var(--font-quicksand)", body: "var(--font-quicksand)" },
  { id: "natural", name: "Natural", heading: "var(--font-fraunces)", body: "var(--font-work-sans)" },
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

export const FOOTERS: { id: FooterId; name: string; description: string }[] = [
  { id: "columnas", name: "Columnas", description: "Color principal, marca, páginas y contacto" },
  { id: "clasico", name: "Clásico", description: "Claro, con logo y redes" },
  { id: "llamado", name: "Llamado", description: "Invita a escribir por WhatsApp" },
  { id: "minimal", name: "Mínimo", description: "Centrado y sencillo" },
];

export function getFooter(id: FooterId | undefined) {
  return FOOTERS.find((footer) => footer.id === id) ?? FOOTERS[0];
}

/**
 * Convierte el estilo de un sitio en variables CSS. globals.css las expone como
 * utilidades: bg-site-primary, font-site-heading, rounded-site…
 * El tamaño del texto escala el font-size base: dentro de la página se usan unidades em.
 */
export function themeStyle(style: SiteStyle): CSSProperties {
  const colors = paletteColors(style);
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

/** Colores de muestra de una paleta (principal, secundario, fondo). */
export function paletteSwatches(colors: PaletteColors): string[] {
  return [colors.primary, colors.secondary, colors.background];
}
