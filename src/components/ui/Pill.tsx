import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

/** "Botón píldora" del Figma: Inter SemiBold 14, 14 × 8 px, totalmente redondo. */
export type PillVariant = "blanca" | "gris" | "oscura";

const variants: Record<PillVariant, string> = {
  blanca: "border border-gris-300 bg-white text-gris-900 hover:bg-gris-100",
  gris: "border border-gris-300 bg-gris-100 text-gris-900 hover:bg-gris-150",
  oscura: "border border-gris-900 bg-gris-900 text-white",
};

export function pillClass(variant: PillVariant = "blanca", className?: string) {
  return cn(
    "inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-semibold whitespace-nowrap",
    "transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-verde",
    "disabled:cursor-not-allowed disabled:opacity-50",
    variants[variant],
    className,
  );
}

export function Pill({
  variant = "blanca",
  className,
  type = "button",
  ...props
}: { variant?: PillVariant } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type={type} className={pillClass(variant, className)} {...props} />;
}
