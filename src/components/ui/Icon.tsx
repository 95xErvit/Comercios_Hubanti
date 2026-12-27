import { cn } from "@/lib/cn";

/** Íconos exportados del Figma (public/icons). */
export type IconName =
  | "arrow-left"
  | "arrow-right"
  | "arrow-up"
  | "browsers"
  | "caret-down"
  | "caret-right"
  | "certificate"
  | "check"
  | "check-circle"
  | "clock"
  | "credit-card"
  | "device-mobile"
  | "device-tablet"
  | "eye"
  | "eye-slash"
  | "eyeglasses"
  | "facebook"
  | "file-pdf"
  | "floppy-disk"
  | "globe"
  | "graduation-cap"
  | "house"
  | "instagram"
  | "linkedin"
  | "lock"
  | "magnifying-glass"
  | "map-pin"
  | "minus"
  | "monitor"
  | "paint-bucket"
  | "palette"
  | "pencil-simple"
  | "plus"
  | "rocket-launch"
  | "shopping-cart"
  | "sign-out"
  | "smiley"
  | "squares-four"
  | "storefront"
  | "swap"
  | "tag"
  | "tiktok"
  | "trash"
  | "truck"
  | "upload-simple"
  | "user"
  | "user-circle-gear"
  | "whatsapp-logo"
  | "x"
  | "x-twitter"
  | "youtube";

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
