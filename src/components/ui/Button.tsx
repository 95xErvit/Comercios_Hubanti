import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Icon } from "./Icon";

/**
 * Botones del Figma (altura 45 px, radio 8 px, Inter Medium 16):
 * - principal: verde Hubanti.
 * - secundario: rosa Hubanti.
 * - terciario: blanco con borde verde.
 * - claro: verde claro (Crear cuenta del encabezado).
 * La flecha va una sola vez, al final y hacia adelante.
 */
export type ButtonVariant = "principal" | "secundario" | "terciario" | "claro";

const variants: Record<ButtonVariant, string> = {
  principal: "bg-verde text-gris-50 hover:bg-verde-oscuro",
  secundario: "border-[0.5px] border-borde-boton bg-rosa text-beige hover:brightness-95",
  terciario: "border border-verde bg-white text-verde hover:bg-verde-claro",
  claro: "border-[0.5px] border-borde-boton bg-verde-claro text-verde hover:brightness-[0.97]",
};

export function buttonClass(variant: ButtonVariant, withArrow = true, className?: string) {
  return cn(
    "inline-flex h-[45px] shrink-0 items-center justify-center gap-2 rounded-lg text-base font-medium whitespace-nowrap",
    "transition-[background-color,filter,transform] duration-150 active:scale-[0.98]",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-verde",
    "disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100",
    withArrow ? "pr-4 pl-6" : "px-6",
    variants[variant],
    className,
  );
}

function Arrow() {
  return <Icon name="arrow-right" className="transition-transform duration-150 group-hover:translate-x-0.5" />;
}

interface CommonProps {
  variant?: ButtonVariant;
  arrow?: boolean;
  className?: string;
  children: ReactNode;
}

export function Button({
  variant = "principal",
  arrow = true,
  className,
  children,
  type = "button",
  ...props
}: CommonProps & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type={type} className={cn("group", buttonClass(variant, arrow, className))} {...props}>
      {children}
      {arrow && <Arrow />}
    </button>
  );
}

export function ButtonLink({
  href,
  variant = "principal",
  arrow = true,
  className,
  children,
}: CommonProps & { href: string }) {
  return (
    <Link href={href} className={cn("group", buttonClass(variant, arrow, className))}>
      {children}
      {arrow && <Arrow />}
    </Link>
  );
}
