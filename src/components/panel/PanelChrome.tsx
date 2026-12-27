"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Logo } from "@/components/brand/Logo";
import { Icon, type IconName } from "@/components/ui/Icon";
import { getPlan } from "@/lib/catalog";
import { cn } from "@/lib/cn";
import { usePanel } from "./PanelProvider";

/** Encabezado del panel: logo, notificaciones y cuenta del comercio. */
export function PanelHeader() {
  const { site } = usePanel();
  return (
    <header className="flex h-[102px] items-center justify-between border-b border-gris-150 bg-gris-100 px-8">
      <Logo href="/admin" className="h-[38px]" />
      <div className="flex items-center gap-4">
        <button
          type="button"
          aria-label="Notificaciones"
          className="grid size-9 place-items-center rounded-full transition-colors hover:bg-gris-150 focus-visible:outline-2 focus-visible:outline-verde"
        >
          <Image src="/icons/notifications.svg" alt="" width={24} height={24} />
        </button>
        <div className="flex items-center gap-2">
          <span aria-hidden="true" className="grid size-7 place-items-center rounded-full bg-avatar text-base text-white">
            {site.profile.name.trim().charAt(0).toUpperCase() || "H"}
          </span>
          <div className="flex flex-col gap-1 text-[10.5px] leading-none text-black">
            <span>{site.profile.name || "Mi negocio"}</span>
            <span className="font-light">Plan {getPlan(site.plan).name}</span>
          </div>
        </div>
        <button
          type="button"
          aria-label="Más opciones"
          className="grid size-9 place-items-center rounded-full transition-colors hover:bg-gris-150 focus-visible:outline-2 focus-visible:outline-verde"
        >
          <Image src="/icons/more.svg" alt="" width={24} height={24} />
        </button>
      </div>
    </header>
  );
}

interface NavItem {
  href: string;
  label: string;
  icon: IconName;
  isActive: (pathname: string, editar: string | null) => boolean;
}

const NAV: NavItem[] = [
  { href: "/admin", label: "Inicio", icon: "house", isActive: (path) => path === "/admin" },
  {
    href: "/admin/sitios",
    label: "Editor de web",
    icon: "paint-bucket",
    isActive: (path, editar) =>
      path.startsWith("/admin/sitios") ||
      (path.startsWith("/admin/editor") && !editar) || path.startsWith("/admin/disposiciones") ||
      path.startsWith("/admin/productos") || path.startsWith("/admin/publicar"),
  },
  {
    href: "/admin/editor?editar=perfil",
    label: "Mi perfil",
    icon: "user-circle-gear",
    isActive: (path, editar) => path.startsWith("/admin/editor") && editar === "perfil",
  },
  {
    href: "",
    label: "Huella verde",
    icon: "certificate",
    isActive: (path, editar) => path.startsWith("/admin/editor") && editar === "practicas",
  },
  { href: "/admin/guias", label: "Guías", icon: "graduation-cap", isActive: (path) => path.startsWith("/admin/guias") },
];

/** Barra lateral ("Menú" del Figma): logo del comercio y navegación. */
export function PanelSidebar() {
  const { site } = usePanel();
  const pathname = usePathname();
  const editar = useSearchParams().get("editar");

  return (
    <aside className="w-[200px] shrink-0 bg-white py-6">
      <div className="flex flex-col gap-4 px-2 py-4">
        <div className="h-20 overflow-hidden rounded bg-white">
          {site.profile.logoImage ? (
            // eslint-disable-next-line @next/next/no-img-element -- imagen local del comercio (data URL)
            <img src={site.profile.logoImage} alt={`Logo de ${site.profile.name}`} className="size-full object-contain" />
          ) : (
            <Image src="/brand/logo-placeholder.png" alt="Logo de tu negocio (aún sin subir)" width={720} height={376} className="size-full object-cover" />
          )}
        </div>
        <nav aria-label="Panel del comercio">
          <ul className="flex flex-col gap-2">
            {NAV.map((item) => {
              const active = item.isActive(pathname, editar);
              return (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "group animar-seleccion flex items-center gap-2.5 rounded p-2 text-sm transition-[background-color,color,padding] duration-200 ease-out focus-visible:outline-2 focus-visible:outline-verde",
                      active ? "bg-verde text-beige shadow-[0_6px_16px_-10px_rgb(2_59_63/0.8)]" : "text-gris-900 hover:bg-gris-100 hover:pl-3",
                    )}
                  >
                    <Icon name={item.icon} className="size-[22px] transition-transform duration-200 group-hover:scale-110" />
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </aside>
  );
}
