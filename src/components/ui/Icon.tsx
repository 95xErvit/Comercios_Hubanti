import { cn } from "@/lib/cn";

/** Íconos exportados del Figma (public/icons). */
export type IconName =
  | "arrow-down"
  | "arrow-left"
  | "arrow-right"
  | "arrow-up"
  | "arrows-down-up"
  | "bank"
  | "browsers"
  | "caret-down"
  | "caret-right"
  | "calendar"
  | "camera"
  | "certificate"
  | "check"
  | "check-circle"
  | "clock"
  | "copy"
  | "credit-card"
  | "device-mobile"
  | "dots-six"
  | "device-tablet"
  | "eye"
  | "eye-slash"
  | "envelope"
  | "eyeglasses"
  | "facebook"
  | "file-pdf"
  | "floppy-disk"
  | "gear"
  | "globe"
  | "graduation-cap"
  | "house"
  | "key"
  | "instagram"
  | "link"
  | "linkedin"
  | "lock"
  | "magnifying-glass"
  | "map-pin"
  | "minus"
  | "monitor"
  | "paint-bucket"
  | "palette"
  | "pencil-simple"
  | "phone"
  | "plus"
  | "rocket-launch"
  | "shopping-cart"
  | "sign-out"
  | "smiley"
  | "squares-four"
  | "star"
  | "star-fill"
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
