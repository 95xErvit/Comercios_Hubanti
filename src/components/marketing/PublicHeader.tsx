"use client";

import Link from "next/link";
import { useEffect, useId, useState } from "react";
import { Logo } from "@/components/brand/Logo";
import { ButtonLink } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import { retraso } from "@/lib/motion";

const links = [
  { href: "/#planes", label: "Planes" },
  { href: "/#contacto", label: "Contáctanos" },
];

const underline =
  "relative rounded py-1 text-sm font-medium text-gris-900 focus-visible:outline-2 focus-visible:outline-verde " +
  "after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:origin-left after:scale-x-0 after:rounded-full after:bg-verde " +
  "after:transition-transform after:duration-300 after:ease-[cubic-bezier(0.2,0.7,0.2,1)] hover:after:scale-x-100 focus-visible:after:scale-x-100";

/**
 * Encabezado público ("Component 2" del Figma): logo, enlaces e ingreso.
 * Entra escalonado al cargar, se compacta y gana sombra al bajar, y el menú móvil se despliega con altura animada.
 */
export function PublicHeader() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuId = useId();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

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
    <header
      className={cn(
        "sticky top-0 z-30 border-b bg-gris-100 transition-[box-shadow,border-color] duration-500",
        scrolled || open ? "border-gris-150 shadow-[0_6px_24px_-12px_rgb(43_44_43/0.22)]" : "border-gris-150",
      )}
    >
      <div
        className={cn(
          "flex items-center justify-between px-5 transition-[height] duration-500 ease-[cubic-bezier(0.2,0.7,0.2,1)] md:px-8",
          scrolled ? "h-16 md:h-[78px]" : "h-[72px] md:h-[96px]",
        )}
      >
        <span className="nav-entrada">
          <Logo className={cn("transition-[height] duration-500", scrolled ? "h-7 md:h-8" : "h-8 md:h-[36px]")} />
        </span>

        <nav aria-label="Principal" className="hidden items-center gap-6 md:flex">
          {links.map((link, index) => (
            <Link key={link.href} href={link.href} style={retraso(120 + index * 90)} className={cn("nav-entrada", underline)}>
              {link.label}
            </Link>
          ))}
          <div className="nav-entrada flex items-center gap-2" style={retraso(320)}>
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
          style={retraso(150)}
          className="nav-entrada grid size-11 place-items-center rounded-lg text-gris-900 transition-colors hover:bg-gris-150 focus-visible:outline-2 focus-visible:outline-verde md:hidden"
          aria-expanded={open}
          aria-controls={menuId}
          aria-label={open ? "Cerrar menú" : "Abrir menú"}
          onClick={() => setOpen((value) => !value)}
        >
          <span aria-hidden="true" className="relative block h-3.5 w-5">
            <span className={cn("absolute left-0 h-0.5 w-5 rounded bg-current transition-[transform,top] duration-300", open ? "top-1.5 rotate-45" : "top-0")} />
            <span className={cn("absolute top-1.5 left-0 h-0.5 w-5 rounded bg-current transition-[opacity,transform] duration-300", open && "scale-x-0 opacity-0")} />
            <span className={cn("absolute left-0 h-0.5 w-5 rounded bg-current transition-[transform,top] duration-300", open ? "top-1.5 -rotate-45" : "top-3")} />
          </span>
        </button>
      </div>

      {/* Menú móvil: la altura se anima de 0 a su contenido (grid 0fr → 1fr). */}
      <div
        id={menuId}
        inert={!open}
        data-abierto={open}
        className={cn(
          "menu-movil absolute inset-x-0 top-full grid border-gris-150 bg-gris-100 transition-[grid-template-rows,opacity,border-color] duration-500 ease-[cubic-bezier(0.2,0.7,0.2,1)] md:hidden",
          open ? "grid-rows-[1fr] border-b opacity-100 shadow-[0_16px_24px_-16px_rgb(43_44_43/0.25)]" : "grid-rows-[0fr] opacity-0",
        )}
      >
        <div className="overflow-hidden">
          <div className="px-5 pt-2 pb-6">
            <nav aria-label="Principal móvil" className="flex flex-col">
              {links.map((link, index) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  style={retraso(80 + index * 70)}
                  className="menu-movil-item flex items-center justify-between border-b border-gris-150 py-3.5 text-base font-medium text-gris-900"
                >
                  {link.label}
                  <span aria-hidden="true" className="icono size-4 text-gris-500" style={{ maskImage: "url(/icons/arrow-right.svg)", WebkitMaskImage: "url(/icons/arrow-right.svg)" }} />
                </Link>
              ))}
            </nav>
            <div className="menu-movil-item mt-5 grid grid-cols-2 gap-2" style={retraso(240)}>
              <ButtonLink href="/admin" arrow={false}>
                Iniciar sesión
              </ButtonLink>
              <ButtonLink href="/registro" variant="claro" arrow={false}>
                Crear cuenta
              </ButtonLink>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
