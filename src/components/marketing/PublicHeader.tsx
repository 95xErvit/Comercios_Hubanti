"use client";

import Link from "next/link";
import { useEffect, useId, useState } from "react";
import { Logo } from "@/components/brand/Logo";
import { ButtonLink } from "@/components/ui/Button";
import { cn } from "@/lib/cn";

const links = [
  { href: "/#planes", label: "Planes" },
  { href: "/#contacto", label: "Contáctanos" },
];

/** Encabezado público ("Component 2" del Figma): logo, enlaces e ingreso. */
export function PublicHeader() {
  const [open, setOpen] = useState(false);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    const onResize = () => window.innerWidth >= 768 && setOpen(false);
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, [open]);

  return (
    <header className="relative z-30 border-b border-gris-150 bg-gris-100">
      <div className="flex h-[76px] items-center justify-between px-5 md:h-[109px] md:px-8">
        <Logo className="h-8 md:h-[38px]" />

        <nav aria-label="Principal" className="hidden items-center gap-4 md:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded text-sm font-medium text-gris-900 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-verde"
            >
              {link.label}
            </Link>
          ))}
          <div className="flex items-center gap-2">
            <ButtonLink href="/admin" arrow={false}>
              Iniciar sesión
            </ButtonLink>
            <ButtonLink href="/registro" variant="claro" arrow={false}>
              Crear cuenta
            </ButtonLink>
          </div>
        </nav>

        <button
          type="button"
          className="grid size-11 place-items-center rounded-lg text-gris-900 hover:bg-gris-150 focus-visible:outline-2 focus-visible:outline-verde md:hidden"
          aria-expanded={open}
          aria-controls={menuId}
          aria-label={open ? "Cerrar menú" : "Abrir menú"}
          onClick={() => setOpen((value) => !value)}
        >
          <span aria-hidden="true" className="relative block h-3.5 w-5">
            <span className={cn("absolute left-0 h-0.5 w-5 rounded bg-current transition-transform", open ? "top-1.5 rotate-45" : "top-0")} />
            <span className={cn("absolute top-1.5 left-0 h-0.5 w-5 rounded bg-current transition-opacity", open && "opacity-0")} />
            <span className={cn("absolute left-0 h-0.5 w-5 rounded bg-current transition-transform", open ? "top-1.5 -rotate-45" : "top-3")} />
          </span>
        </button>
      </div>

      <div
        id={menuId}
        hidden={!open}
        className="animar-entrada absolute inset-x-0 top-full border-b border-gris-150 bg-gris-100 px-5 pt-2 pb-6 md:hidden"
      >
        <nav aria-label="Principal móvil" className="flex flex-col">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className="border-b border-gris-150 py-3.5 text-base font-medium text-gris-900"
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="mt-5 grid grid-cols-2 gap-2">
          <ButtonLink href="/admin" arrow={false}>
            Iniciar sesión
          </ButtonLink>
          <ButtonLink href="/registro" variant="claro" arrow={false}>
            Crear cuenta
          </ButtonLink>
        </div>
      </div>
    </header>
  );
}
