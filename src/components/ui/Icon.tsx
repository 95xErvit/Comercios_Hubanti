import { cn } from "@/lib/cn";

/** Íconos exportados del Figma (public/icons). */
export type IconName =
  | "arrow-right"
  | "arrow-up"
  | "caret-down"
  | "certificate"
  | "check-circle"
  | "eyeglasses"
  | "facebook"
  | "graduation-cap"
  | "house"
  | "instagram"
  | "paint-bucket"
  | "smiley"
  | "user"
  | "user-circle-gear"
  | "x"
  | "x-twitter";

/**
 * Ícono monocromo: el SVG del Figma se usa como máscara y toma el color del texto,
 * así el mismo archivo sirve para el estado normal y el activo.
 */
export function Icon({ name, className }: { name: IconName; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn("icono size-4", className)}
      style={{ maskImage: `url(/icons/${name}.svg)`, WebkitMaskImage: `url(/icons/${name}.svg)` }}
    />
  );
}
