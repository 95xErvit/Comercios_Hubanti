import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Icon, type IconName } from "./Icon";

/**
 * Botones del Figma (radio 8 px, Inter Medium), un poco más compactos: 42 px y 15 px:
 * - principal: verde Hubanti.
 * - secundario: rosa Hubanti.
 * - terciario: blanco con borde verde.
 * - claro: verde claro (Crear cuenta del encabezado).
 * - peligro: rojo, solo para confirmar algo que no se puede deshacer (quitar).
 *
 * Íconos:
 * - `icon`: ícono de la acción, al inicio (guardar, cancelar, volver, publicar…).
 * - flecha al final, hacia adelante: solo para avanzar (por defecto si no hay ícono).
 */
export type ButtonVariant = "principal" | "secundario" | "terciario" | "claro" | "peligro";

const variants: Record<ButtonVariant, string> = {
  principal: "bg-verde text-gris-50 hover:bg-verde-oscuro",
  secundario: "border-[0.5px] border-borde-boton bg-rosa text-beige hover:brightness-95",
  terciario: "border border-verde bg-white text-verde hover:bg-verde-claro",
  claro: "border-[0.5px] border-borde-boton bg-verde-claro text-verde hover:brightness-[0.97]",
  peligro: "bg-peligro text-white hover:bg-peligro-oscuro",
};

export function buttonClass(variant: ButtonVariant, withArrow = true, className?: string, withIcon = false) {
  return cn(
    "group inline-flex h-[42px] shrink-0 items-center justify-center gap-2 rounded-lg text-[15px] font-medium whitespace-nowrap",
    "transition-[background-color,filter,transform,box-shadow] duration-200 ease-out hover:-translate-y-px hover:shadow-md active:translate-y-0 active:scale-[0.98] active:shadow-none",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-verde",
    "disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0 disabled:hover:shadow-none disabled:active:scale-100",
    withIcon && withArrow ? "px-4" : withIcon ? "pr-5 pl-4" : withArrow ? "pr-3.5 pl-5" : "px-5",
    variants[variant],
    className,
  );
}

function Arrow() {
  return <Icon name="arrow-right" className="transition-transform duration-200 group-hover:translate-x-0.5" />;
}

function ActionIcon({ name }: { name: IconName }) {
  const motion: Partial<Record<IconName, string>> = {
    "arrow-left": "group-hover:-translate-x-0.5",
    "rocket-launch": "group-hover:-translate-y-0.5 group-hover:translate-x-0.5",
    plus: "group-hover:rotate-90",
    x: "group-hover:rotate-90",
  };
  return <Icon name={name} className={cn("size-[17px] transition-transform duration-200", motion[name])} />;
}

interface CommonProps {
  variant?: ButtonVariant;
  /** Ícono de la acción, al inicio. */
  icon?: IconName;
  /** Flecha final hacia adelante. Por defecto solo si no hay ícono. */
  arrow?: boolean;
  className?: string;
  children: ReactNode;
}

export function Button({
  variant = "principal",
  icon,
  arrow,
  className,
  children,
  type = "button",
  ...props
}: CommonProps & ButtonHTMLAttributes<HTMLButtonElement>) {
  const showArrow = arrow ?? !icon;
  return (
    <button type={type} className={buttonClass(variant, showArrow, className, Boolean(icon))} {...props}>
      {icon && <ActionIcon name={icon} />}
      {children}
      {showArrow && <Arrow />}
    </button>
  );
}

export function ButtonLink({
  href,
  variant = "principal",
  icon,
  arrow,
  className,
  children,
  target,
}: CommonProps & { href: string; target?: string }) {
  const showArrow = arrow ?? !icon;
  return (
    <Link
      href={href}
      target={target}
      rel={target === "_blank" ? "noreferrer" : undefined}
      className={buttonClass(variant, showArrow, className, Boolean(icon))}
    >
      {icon && <ActionIcon name={icon} />}
      {children}
      {showArrow && <Arrow />}
    </Link>
  );
}
