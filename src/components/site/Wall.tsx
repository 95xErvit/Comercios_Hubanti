"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { getSocialNetwork, practiceLabels } from "@/lib/catalog";
import { cn } from "@/lib/cn";
import { formatPrice, whatsappUrl } from "@/lib/format";
import { layoutOf, layoutStyle, type Layout } from "@/lib/layouts";
import { profileLine } from "@/lib/site";
import { themeStyle } from "@/lib/theme";
import type { Product, Section, Site, SitePage, StoryBlock } from "@/lib/types";

/**
 * Piezas del "muro": la página del comercio tal como la ven sus clientes.
 * El editor las envuelve con controles de edición; la página publicada las usa tal cual.
 * Dentro del muro las medidas van en em para que "Tamaño del texto" escale todo.
 *
 * La disposición (lib/layouts.ts) decide la estructura de cada pieza; los colores y las
 * fuentes siempre son los que eligió el comercio en «Estilo de tu página».
 */

const LayoutContext = createContext<Layout | null>(null);

/** Disposición del sitio que se está mostrando. */
export function useLayout(): Layout {
  const layout = useContext(LayoutContext);
  if (!layout) throw new Error("useLayout se usa dentro de WallTheme");
  return layout;
}

/** Contenedor con el estilo del comercio (paleta, tipografía, forma de botones) y su disposición. */
export function WallTheme({ site, className, children }: { site: Site; className?: string; children: ReactNode }) {
  const layout = layoutOf(site);
  return (
    <LayoutContext.Provider value={layout}>
      <div
        style={{ ...themeStyle(site.style), ...layoutStyle(layout) }}
        data-disposicion={layout.id}
        data-textura={layout.rhythm.texture === "ninguna" ? undefined : layout.rhythm.texture}
        className={cn("tema-sitio @container font-site-body text-site-text", className)}
      >
        {children}
      </div>
    </LayoutContext.Provider>
  );
}

export const wallCard = "rounded-site-card border border-site-border bg-site-surface";

/** Botón con la forma elegida por el comercio. */
export const siteButton =
  "inline-flex items-center justify-center gap-2 rounded-site bg-site-primary px-[1.25em] py-[0.7em] text-[0.875em] font-semibold text-site-on-primary transition-[filter,border-radius,transform] duration-300 hover:-translate-y-px hover:brightness-110 active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-site-primary";

/** Botón secundario (borde con el color principal). */
export const siteButtonOutline =
  "inline-flex items-center justify-center gap-2 rounded-site border border-site-primary bg-site-surface px-[1.25em] py-[0.7em] text-[0.875em] font-semibold text-site-primary transition-[background-color,border-radius,transform] duration-300 hover:-translate-y-px hover:bg-site-soft active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-site-primary";

/** Botón claro para fondos de color o fotos (portadas dividida e inmersiva). */
const siteButtonLight =
  "inline-flex items-center justify-center gap-2 rounded-site bg-site-surface px-[1.25em] py-[0.7em] text-[0.875em] font-semibold text-site-primary transition-[filter,border-radius,transform] duration-300 hover:-translate-y-px hover:brightness-95 active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-site-surface";

/** Píldora blanca del muro ("Botón píldora" del Figma). */
export const wallPill =
  "inline-flex shrink-0 items-center rounded-full border border-site-border bg-site-surface px-[0.875em] py-[0.5em] text-[0.875em] font-semibold text-site-text whitespace-nowrap";

export function SiteTag({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span className={cn("inline-flex items-center rounded px-[0.5em] py-[0.125em] text-[0.75em] font-light whitespace-nowrap bg-site-soft text-site-primary", className)}>
      {children}
    </span>
  );
}

/** Tamaño de los títulos según la escala de la disposición (en las secciones se suaviza a la mitad). */
const heroTitle = "text-[calc(1.6em*var(--site-heading-scale))] @3xl:text-[calc(2em*var(--site-heading-scale))]";
const sectionTitle =
  "text-[calc(1.35em*(1+(var(--site-heading-scale)-1)*0.5))] @3xl:text-[calc(1.5em*(1+(var(--site-heading-scale)-1)*0.5))]";

/* ---------- Perfil: portada y logo ---------- */

interface ProfileProps {
  site: Site;
  coverAction?: ReactNode;
  profileAction?: ReactNode;
  /** La tienda puede quitar el botón de WhatsApp ("Configurar ventas"). */
  whatsapp?: boolean;
}

export function WallProfile(props: ProfileProps) {
  const layout = useLayout();
  switch (layout.hero) {
    case "titular":
      return <HeroTitular {...props} />;
    case "dividido":
      return <HeroDividido {...props} />;
    case "inmersivo":
      return <HeroInmersivo {...props} />;
    case "centrado":
      return <HeroPerfil {...props} centered />;
    case "collage":
      return <HeroCollage {...props} />;
    case "sello":
      return <HeroSello {...props} />;
    case "banda":
      return <HeroBanda {...props} />;
    case "formas":
      return <HeroFormas {...props} />;
    case "impacto":
      return <HeroImpacto {...props} />;
    default:
      return <HeroPerfil {...props} />;
  }
}

function Cover({ site, className }: { site: Site; className?: string }) {
  if (!site.profile.coverImage) return null;
  // eslint-disable-next-line @next/next/no-img-element -- imagen local del comercio (data URL)
  return <img src={site.profile.coverImage} alt="" className={cn("absolute inset-0 size-full object-cover", className)} />;
}

function Logo({ site, className }: { site: Site; className?: string }) {
  const { profile } = site;
  return (
    <div className={cn("relative grid shrink-0 place-items-center overflow-hidden rounded-full bg-site-primary text-[0.875em] font-semibold text-site-on-primary", className)}>
      {profile.logoImage ? (
        // eslint-disable-next-line @next/next/no-img-element -- imagen local del comercio (data URL)
        <img src={profile.logoImage} alt={`Logo de ${profile.name}`} className="size-full object-cover" />
      ) : (
        <span>{profile.name ? profile.name.slice(0, 2).toUpperCase() : "Tu logo"}</span>
      )}
    </div>
  );
}

function Practices({ site, className, tagClassName, limit = 3 }: { site: Site; className?: string; tagClassName?: string; limit?: number }) {
  if (site.practiceIds.length === 0) return null;
  return (
    <ul aria-label="Prácticas declaradas" className={cn("flex flex-wrap gap-[0.5em]", className)}>
      {practiceLabels(site.practiceIds.slice(0, limit)).map((label) => (
        <li key={label}>
          <SiteTag className={tagClassName}>{label}</SiteTag>
        </li>
      ))}
    </ul>
  );
}

function WhatsAppButton({ site, show, className }: { site: Site; show: boolean; className?: string }) {
  if (!show || !site.contact.whatsapp) return null;
  return (
    <a href={whatsappUrl(site.contact.whatsapp, site.contact.autoMessage)} target="_blank" rel="noreferrer" className={className ?? siteButton}>
      <WhatsAppMark />
      Pedir por WhatsApp
    </a>
  );
}

function Name({ site, className, weight = "font-medium", size = heroTitle }: { site: Site; className?: string; weight?: string; size?: string }) {
  return <h1 className={cn("font-site-heading leading-[1.05] text-balance", weight, size, className)}>{site.profile.name || "Tu negocio"}</h1>;
}

/** Perfil de siempre: portada arriba y la fila de logo y nombre (centrada en «centrado»). */
function HeroPerfil({ site, coverAction, profileAction, whatsapp = true, centered = false }: ProfileProps & { centered?: boolean }) {
  const { profile } = site;
  return (
    <section aria-label="Perfil del negocio" className={cn(wallCard, "overflow-hidden")}>
      <div className={cn("relative flex items-end justify-end bg-site-soft p-[1em]", centered ? "h-[8em] @3xl:h-[11em]" : "h-[10em] @3xl:h-[15em] @7xl:h-[19em]")}>
        <Cover site={site} />
        {coverAction && <div className="relative">{coverAction}</div>}
      </div>
      <div
        className={cn(
          "flex flex-col gap-[1.25em] px-[1.5em] pb-[1.5em]",
          centered ? "items-center pb-[2.5em] text-center" : "@3xl:flex-row @3xl:items-end",
        )}
      >
        <Logo site={site} className={cn("-mt-[3em] size-[6em] border-4 border-site-surface @3xl:size-[8em]", !centered && "@3xl:mt-0")} />
        <div className={cn("flex min-w-0 flex-1 flex-col gap-[0.375em] @3xl:pt-[1em]", centered && "max-w-[36em] items-center")}>
          <Name site={site} />
          <p className="text-[0.875em] text-site-muted">{profileLine(site)}</p>
          {profile.bio && <p className="text-[0.875em] text-site-text">{profile.bio}</p>}
          <Practices site={site} className={cn(centered && "justify-center")} />
          <WhatsAppButton site={site} show={whatsapp} className={cn(siteButton, "mt-[0.5em] self-start", centered && "self-center")} />
        </div>
        {profileAction}
      </div>
    </section>
  );
}

/** Titular: el nombre y la historia mandan; la foto va en una franja angosta. */
function HeroTitular({ site, coverAction, profileAction, whatsapp = true }: ProfileProps) {
  const { profile } = site;
  return (
    <section aria-label="Perfil del negocio" className="grid gap-[1.5em] py-[1em] @3xl:grid-cols-[minmax(0,1fr)_15em] @3xl:gap-[3em] @3xl:py-[2.5em]">
      <div className="flex min-w-0 flex-col items-start gap-[1em]">
        <div className="flex items-center gap-[0.75em]">
          <Logo site={site} className="size-[3em]" />
          <p className="text-[0.875em] text-site-muted">{profileLine(site)}</p>
        </div>
        <Name site={site} weight="font-semibold" className="tracking-[-0.02em]" />
        {profile.bio && <p className="max-w-[34em] text-[1.15em] leading-relaxed text-site-text @3xl:text-[1.3em]">{profile.bio}</p>}
        <Practices site={site} />
        <div className="flex flex-wrap items-center gap-[0.75em]">
          <WhatsAppButton site={site} show={whatsapp} />
          {profileAction}
        </div>
      </div>
      <div className="relative flex h-[10em] items-end justify-end overflow-hidden rounded-site-card bg-site-soft p-[0.75em] @3xl:h-auto @3xl:min-h-[20em]">
        <Cover site={site} />
        {coverAction && <div className="relative">{coverAction}</div>}
      </div>
    </section>
  );
}

/** Dividida: el mensaje en un bloque del color principal y la foto al lado. */
function HeroDividido({ site, coverAction, profileAction, whatsapp = true }: ProfileProps) {
  const { profile } = site;
  return (
    <section aria-label="Perfil del negocio" className={cn(wallCard, "grid overflow-hidden @3xl:grid-cols-2")}>
      <div className="flex flex-col items-start justify-center gap-[0.9em] bg-site-primary p-[1.75em] text-site-on-primary @3xl:p-[2.75em]">
        <Logo site={site} className="size-[4em] border-2 border-site-on-primary/40" />
        <Name site={site} />
        <p className="text-[0.875em] opacity-80">{profileLine(site)}</p>
        {profile.bio && <p className="text-[1em] opacity-95">{profile.bio}</p>}
        <Practices site={site} />
        <div className="mt-[0.5em] flex flex-wrap items-center gap-[0.75em]">
          <WhatsAppButton site={site} show={whatsapp} className={cn(siteButtonLight, "text-[1em]")} />
          {profileAction}
        </div>
      </div>
      <div className="relative flex min-h-[12em] items-end justify-end bg-site-soft p-[1em] @3xl:min-h-[24em]">
        <Cover site={site} />
        {coverAction && <div className="relative">{coverAction}</div>}
      </div>
    </section>
  );
}

/** Inmersiva: la foto a todo el ancho y el texto encima, sobre un velo que asegura el contraste. */
function HeroInmersivo({ site, coverAction, profileAction, whatsapp = true }: ProfileProps) {
  const { profile } = site;
  return (
    <section aria-label="Perfil del negocio" className="relative isolate flex min-h-[24em] flex-col justify-end overflow-hidden rounded-site-card bg-site-primary @3xl:min-h-[32em] @7xl:min-h-[38em]">
      <Cover site={site} className="-z-10" />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-t from-black/80 via-black/35 to-black/5" />
      {coverAction && <div className="absolute top-[1em] right-[1em]">{coverAction}</div>}
      <div className="flex flex-col gap-[1.25em] p-[1.5em] text-white @3xl:flex-row @3xl:items-end @3xl:p-[2.5em]">
        <div className="flex min-w-0 flex-1 flex-col items-start gap-[0.6em]">
          <Logo site={site} className="h-[4.5em] w-[6em] rounded-[50%] border-2 border-white/70" />
          <Name site={site} className="max-w-[16em] [text-shadow:0_1px_12px_rgb(0_0_0/0.35)]" />
          <p className="text-[0.875em] text-white/85">{profileLine(site)}</p>
          {profile.bio && <p className="max-w-[36em] text-[1em] text-white/95">{profile.bio}</p>}
          <Practices site={site} tagClassName="bg-white/90" />
          <WhatsAppButton site={site} show={whatsapp} className={cn(siteButtonLight, "mt-[0.4em]")} />
        </div>
        {profileAction}
      </div>
    </section>
  );
}

/** Fotos de personas para el collage: el equipo o, si no hay, la portada. */
function collagePhotos(site: Site): string[] {
  const team = site.sections.flatMap((section) => (section.type === "equipo" ? (section.data?.team ?? []) : []));
  const photos = team.map((person) => person.photo).filter(Boolean);
  if (site.profile.coverImage) photos.push(site.profile.coverImage);
  return photos.slice(0, 2);
}

/** Collage: tres círculos superpuestos (logo y personas) junto al nombre. */
function HeroCollage({ site, coverAction, profileAction, whatsapp = true }: ProfileProps) {
  const { profile } = site;
  const photos = collagePhotos(site);
  const circle = "size-[6.5em] rounded-full border-4 border-site-surface @3xl:size-[8.5em]";
  return (
    <section aria-label="Perfil del negocio" className={cn(wallCard, "flex flex-col gap-[1.5em] p-[1.5em] @3xl:flex-row @3xl:items-center @3xl:gap-[2.5em] @3xl:p-[2.5em]")}>
      <div aria-hidden={photos.length === 0 || undefined} className="flex shrink-0 items-center">
        <Logo site={site} className={cn(circle, "relative z-10")} />
        {[0, 1].map((index) => (
          <div key={index} className={cn(circle, "relative -ml-[2em] overflow-hidden", index === 0 ? "z-[5] bg-site-secondary" : "bg-site-soft")}>
            {photos[index] && (
              // eslint-disable-next-line @next/next/no-img-element -- imagen local del comercio (data URL)
              <img src={photos[index]} alt="" className="size-full object-cover" />
            )}
          </div>
        ))}
      </div>
      <div className="flex min-w-0 flex-1 flex-col items-start gap-[0.5em]">
        <p className="text-[0.95em] text-site-muted">Hola, somos</p>
        <Name site={site} />
        <p className="text-[0.875em] text-site-muted">{profileLine(site)}</p>
        {profile.bio && <p className="text-[1em]">{profile.bio}</p>}
        <Practices site={site} />
        <div className="mt-[0.5em] flex flex-wrap items-center gap-[0.75em]">
          <WhatsAppButton site={site} show={whatsapp} />
          {coverAction}
          {profileAction}
        </div>
      </div>
    </section>
  );
}

/** Sello: el logo en un sello de borde doble sobre la foto del proceso. */
function HeroSello({ site, coverAction, profileAction, whatsapp = true }: ProfileProps) {
  const { profile } = site;
  return (
    <section aria-label="Perfil del negocio" className={cn(wallCard, "overflow-hidden")}>
      <div className="relative flex h-[11em] items-end justify-end bg-site-soft p-[1em] @3xl:h-[17em]">
        <Cover site={site} />
        {coverAction && <div className="relative">{coverAction}</div>}
      </div>
      <div className="flex flex-col items-center gap-[0.6em] px-[1.5em] pb-[2em] text-center">
        <div className="-mt-[4.5em] grid size-[9em] place-items-center rounded-full border-[6px] border-double border-site-primary bg-site-surface p-[0.4em]">
          <Logo site={site} className="size-full" />
        </div>
        <Name site={site} className="mt-[0.25em]" />
        <p className="flex items-center gap-[0.75em] text-[0.875em] text-site-muted">
          <span aria-hidden="true" className="h-px w-[2em] bg-site-border" />
          {profileLine(site)}
          <span aria-hidden="true" className="h-px w-[2em] bg-site-border" />
        </p>
        {profile.bio && <p className="max-w-[34em] text-[1em]">{profile.bio}</p>}
        <Practices site={site} className="justify-center" />
        <div className="mt-[0.5em] flex flex-wrap items-center justify-center gap-[0.75em]">
          <WhatsAppButton site={site} show={whatsapp} />
          {profileAction}
        </div>
      </div>
    </section>
  );
}

/** Banda: compacta, para ir directo al catálogo. La foto queda como fondo tenue. */
function HeroBanda({ site, coverAction, profileAction, whatsapp = true }: ProfileProps) {
  const { profile } = site;
  return (
    <section aria-label="Perfil del negocio" className={cn(wallCard, "relative isolate overflow-hidden")}>
      <Cover site={site} className="-z-10 opacity-[0.12]" />
      <div className="flex flex-col gap-[1em] p-[1.25em] @3xl:flex-row @3xl:items-center @3xl:gap-[1.5em] @3xl:px-[1.75em]">
        <div className="flex min-w-0 flex-1 items-center gap-[1em]">
          <Logo site={site} className="size-[4em] @3xl:size-[4.5em]" />
          <div className="flex min-w-0 flex-col gap-[0.2em]">
            <Name site={site} size="text-[calc(1.35em*var(--site-heading-scale))] @3xl:text-[calc(1.6em*var(--site-heading-scale))]" />
            <p className="text-[0.875em] text-site-muted">{profileLine(site)}</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-[0.75em]">
          <WhatsAppButton site={site} show={whatsapp} />
          {coverAction}
          {profileAction}
        </div>
      </div>
      {(profile.bio || site.practiceIds.length > 0) && (
        <div className="flex flex-col gap-[0.6em] border-t border-site-border px-[1.25em] py-[0.9em] @3xl:flex-row @3xl:items-center @3xl:px-[1.75em]">
          {profile.bio && <p className="min-w-0 flex-1 text-[0.875em]">{profile.bio}</p>}
          <Practices site={site} />
        </div>
      )}
    </section>
  );
}

/** Formas: bloques del color principal y el secundario como identidad, con el logo encima. */
function HeroFormas({ site, coverAction, profileAction, whatsapp = true }: ProfileProps) {
  const { profile } = site;
  return (
    <section aria-label="Perfil del negocio" className={cn(wallCard, "relative grid overflow-hidden @3xl:grid-cols-[minmax(0,1fr)_20em]")}>
      <div className="relative z-10 flex flex-col items-start gap-[0.6em] p-[1.75em] @3xl:p-[2.75em]">
        <Name site={site} weight="font-bold" />
        <p className="text-[0.875em] text-site-muted">{profileLine(site)}</p>
        {profile.bio && <p className="max-w-[32em] text-[1em]">{profile.bio}</p>}
        <Practices site={site} />
        <div className="mt-[0.5em] flex flex-wrap items-center gap-[0.75em]">
          <WhatsAppButton site={site} show={whatsapp} />
          {coverAction}
          {profileAction}
        </div>
      </div>
      <div className="relative order-first h-[11em] @3xl:order-none @3xl:h-auto @3xl:min-h-[20em]">
        <span aria-hidden="true" className="absolute -top-[3em] -right-[3em] size-[14em] rounded-full bg-site-secondary @3xl:size-[18em]" />
        <span aria-hidden="true" className="absolute bottom-[1em] left-[1.5em] size-[6em] rotate-12 bg-site-primary @3xl:bottom-[2em] @3xl:size-[8em]" />
        <span aria-hidden="true" className="absolute right-[40%] bottom-[-1.5em] size-[5em] rounded-t-full bg-site-soft" />
        <Logo site={site} className="absolute top-1/2 left-1/2 size-[6.5em] -translate-1/2 border-4 border-site-surface shadow-lg @3xl:size-[8em]" />
      </div>
    </section>
  );
}

/** Impacto: foto ambiental y una franja con lo que hace diferente al comercio. */
function HeroImpacto({ site, coverAction, profileAction, whatsapp = true }: ProfileProps) {
  const layout = useLayout();
  const { profile } = site;
  // En Oferta la franja muestra los destacados; en las demás, las prácticas declaradas.
  const featured = layout.badges.featured ? site.products.filter((product) => product.visible && product.featured).slice(0, 4) : [];
  const practices = practiceLabels(site.practiceIds.slice(0, 4));
  return (
    <section aria-label="Perfil del negocio" className={cn(wallCard, "overflow-hidden")}>
      <div className="relative flex h-[12em] items-end justify-end bg-site-soft p-[1em] @3xl:h-[19em]">
        <Cover site={site} />
        {coverAction && <div className="relative">{coverAction}</div>}
      </div>
      <div className="flex flex-col gap-[1.25em] px-[1.5em] py-[1.5em] @3xl:flex-row @3xl:items-center">
        <Logo site={site} className="-mt-[3.5em] size-[5.5em] border-4 border-site-surface @3xl:mt-0" />
        <div className="flex min-w-0 flex-1 flex-col gap-[0.35em]">
          <Name site={site} />
          <p className="text-[0.875em] text-site-muted">{profileLine(site)}</p>
          {profile.bio && <p className="text-[0.95em]">{profile.bio}</p>}
        </div>
        <div className="flex flex-wrap items-center gap-[0.75em]">
          <WhatsAppButton site={site} show={whatsapp} />
          {profileAction}
        </div>
      </div>
      {featured.length > 0 ? (
        <div className="flex flex-col gap-[0.6em] bg-site-primary px-[1.5em] py-[1.1em] text-site-on-primary @3xl:flex-row @3xl:items-center @3xl:gap-[1.5em]">
          <p className="font-site-heading text-[1.15em] font-semibold">Destacados</p>
          <ul className="flex flex-wrap gap-[0.5em]">
            {featured.map((product) => (
              <li key={product.id} className="rounded-full bg-site-surface px-[0.875em] py-[0.35em] text-[0.875em] font-semibold text-site-primary">
                {product.name}
                {site.productsSettings.showPrices && <span className="ml-[0.5em] font-normal text-site-muted">{formatPrice(product.price)}</span>}
              </li>
            ))}
          </ul>
        </div>
      ) : (
        practices.length > 0 && (
          <ul aria-label="Prácticas declaradas" className="grid gap-px bg-site-border @xl:grid-cols-2 @3xl:grid-cols-4">
            {practices.map((label) => (
              <li key={label} className="flex items-center gap-[0.6em] bg-site-primary px-[1.25em] py-[1em] font-site-heading text-[1.05em] font-semibold text-site-on-primary">
                <span aria-hidden="true" className="icono size-[1.1em]" style={{ maskImage: "url(/icons/check.svg)", WebkitMaskImage: "url(/icons/check.svg)" }} />
                {label}
              </li>
            ))}
          </ul>
        )
      )}
    </section>
  );
}

function WhatsAppMark() {
  return (
    <span
      aria-hidden="true"
      className="icono size-[1.15em]"
      style={{ maskImage: "url(/icons/whatsapp-logo.svg)", WebkitMaskImage: "url(/icons/whatsapp-logo.svg)" }}
    />
  );
}

/* ---------- Pestañas (web completa y tienda) ---------- */

const TAB_FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-site-primary";

export function WallTabs({
  pages,
  activeId,
  renderTab,
  action,
}: {
  pages: SitePage[];
  activeId: string;
  renderTab: (page: SitePage, active: boolean, className: string) => ReactNode;
  action?: ReactNode;
}) {
  const { nav } = useLayout();
  const wrapper = {
    subrayada: cn(wallCard, "px-[1.5em]"),
    centrada: "border-y border-site-border px-[0.5em]",
    segmentos: cn(wallCard, "p-[0.375em]"),
    pildoras: "py-[0.25em]",
  }[nav];
  const list = {
    subrayada: "gap-[1.5em]",
    centrada: "gap-[2em] [justify-content:safe_center]",
    segmentos: "gap-[0.25em]",
    pildoras: "gap-[0.5em]",
  }[nav];
  const tab = (active: boolean) =>
    ({
      subrayada: cn(
        "-mb-px border-b-[3px] px-[0.25em] py-[1em]",
        active ? "border-site-primary font-semibold text-site-primary" : "border-transparent text-site-muted hover:text-site-text",
      ),
      centrada: cn(
        "py-[0.9em] tracking-[0.02em] underline-offset-[0.5em]",
        active ? "font-semibold text-site-text underline decoration-site-primary decoration-2" : "text-site-muted hover:text-site-text",
      ),
      segmentos: cn(
        "rounded-site px-[1em] py-[0.6em]",
        active ? "bg-site-primary font-semibold text-site-on-primary" : "text-site-muted hover:bg-site-soft hover:text-site-text",
      ),
      pildoras: cn(
        "rounded-full border px-[1.1em] py-[0.55em]",
        active
          ? "border-site-primary bg-site-primary font-semibold text-site-on-primary"
          : "border-site-border bg-site-surface text-site-text hover:bg-site-soft",
      ),
    })[nav];
  return (
    <div className={cn("flex items-center gap-[1em]", wrapper)}>
      <nav aria-label="Páginas" className={cn("flex min-w-0 flex-1 overflow-x-auto [scrollbar-width:none]", list)}>
        {pages.map((page) => {
          const active = page.id === activeId;
          return renderTab(page, active, cn("shrink-0 text-[1em] whitespace-nowrap transition-colors", TAB_FOCUS, tab(active)));
        })}
      </nav>
      {action}
    </div>
  );
}

/* ---------- Marco de cada sección ---------- */

export function SectionCard({
  title,
  meta,
  actions,
  editing,
  muted,
  children,
  id,
  label,
  index = 0,
}: {
  title: ReactNode;
  /** Nombre accesible cuando el título no es solo texto. */
  label?: string;
  meta?: ReactNode;
  actions?: ReactNode;
  editing?: boolean;
  muted?: boolean;
  children: ReactNode;
  id?: string;
  /** Posición de la sección en la página (las bandas alternan el fondo). */
  index?: number;
}) {
  const { frame } = useLayout();
  // Mientras se edita, todas las disposiciones usan la tarjeta con el borde de «Editando».
  const shape = editing
    ? "rounded-site-card border-2 border-verde bg-site-surface p-[1.25em] @3xl:p-[1.6em]"
    : {
        tarjeta: "rounded-site-card border border-site-border bg-site-surface p-[1.25em] @3xl:p-[1.6em] @7xl:p-[2.25em]",
        filete: "border-t border-site-text/25 pt-[1.5em] pb-[0.5em] @3xl:pt-[2em]",
        // Las bandas alternan superficie y fondo (no el tono suave: lo usan las fotos vacías).
        banda: cn(
          "border-t-[0.35em] px-[1.25em] py-[1.75em] @3xl:px-[2.5em] @3xl:py-[2.75em]",
          index % 2 === 0 ? "border-site-primary bg-site-surface" : "border-site-secondary bg-site-background",
        ),
        nota: "rounded-[2em_1em_2.25em_1.25em/1.5em_2em_1.25em_2em] bg-site-surface p-[1.5em] shadow-[0.55em_0.6em_0_color-mix(in_srgb,var(--site-primary)_16%,transparent)] @3xl:p-[2em]",
        doble: "rounded-site-card border border-site-border bg-site-surface p-[1.5em] shadow-[inset_0_0_0_5px_var(--site-surface),inset_0_0_0_6px_var(--site-border)] @3xl:p-[2em]",
      }[frame];
  const centeredTitle = frame === "doble" && !editing && !actions && !meta;
  return (
    <section
      id={id}
      aria-label={label ?? (typeof title === "string" ? title : undefined)}
      className={cn("flex scroll-mt-6 flex-col gap-[1em] transition-[border-color,opacity]", shape, muted && "opacity-60")}
    >
      <div className={cn("flex flex-wrap items-center gap-[0.75em]", centeredTitle && "justify-center text-center")}>
        <h2 className={cn("font-site-heading leading-tight font-semibold", sectionTitle)}>{title}</h2>
        {meta}
        {actions && <div className="ml-auto flex flex-wrap items-center gap-[0.5em]">{actions}</div>}
      </div>
      {children}
    </section>
  );
}

/* ---------- Contenido de cada tipo de sección ---------- */

function Placeholder({ label, className }: { label?: string; className?: string }) {
  return (
    <div className={cn("grid place-items-center rounded-lg bg-site-soft text-[0.875em] text-site-muted", className)}>
      {label}
    </div>
  );
}

/** Partes de "Nuestra historia" que se editan por separado (cada una en su ventana). */
export type StoryPart = "mission" | "vision" | "values";

export function StoryContent({ section, onEditPart }: { section: Section; onEditPart?: (part: StoryPart) => void }) {
  const editor = Boolean(onEditPart);
  const { mission, vision, values } = section.data ?? {};
  const cards: { part: StoryPart; title: string; text: string; visible: boolean }[] = [
    { part: "mission", title: "Misión", ...blockOf(mission) },
    { part: "vision", title: "Visión", ...blockOf(vision) },
    {
      part: "values",
      title: "Valores",
      text: (values?.items ?? []).map((item) => item.name).filter(Boolean).join(" · "),
      visible: values?.visible ?? true,
    },
  ];
  // En la página publicada solo salen las tarjetas visibles y con contenido; en el editor, todas.
  const shown = editor ? cards : cards.filter((card) => card.visible && card.text.trim());
  return (
    <div className="flex flex-col gap-[1.25em]">
      <div className="flex flex-col gap-[1.25em] @2xl:flex-row">
        {section.image ? (
          // eslint-disable-next-line @next/next/no-img-element -- imagen local del comercio (data URL)
          <img src={section.image} alt="" className="aspect-[220/140] w-full rounded-lg object-cover @2xl:w-[14em] @2xl:shrink-0" />
        ) : (
          <Placeholder label="Foto" className="aspect-[220/140] w-full @2xl:w-[14em] @2xl:shrink-0" />
        )}
        <p className="max-w-[70ch] text-[1em] whitespace-pre-line text-site-muted">
          {section.body || "Cuéntale a la gente quién eres y por qué haces lo que haces."}
        </p>
      </div>
      {shown.length > 0 && (
        <ul className="grid gap-[0.75em] @2xl:grid-cols-3">
          {shown.map((card) => {
            const body = (
              <>
                <span className="flex items-center justify-between gap-[0.5em]">
                  <span className="font-site-heading text-[1.1em] font-semibold">{card.title}</span>
                  {editor && (
                    <span className="text-[0.75em] opacity-80">{card.visible ? "Editar" : "Oculta · Editar"}</span>
                  )}
                </span>
                <span className="line-clamp-4 text-[0.875em] opacity-85">
                  {card.text || (editor ? `Agrega tu ${card.title.toLowerCase()}.` : "")}
                </span>
              </>
            );
            const className = cn(
              "flex h-full flex-col gap-[0.5em] rounded-lg bg-site-primary p-[1em] text-left text-site-on-primary",
              editor && !card.visible && "opacity-50",
            );
            return (
              <li key={card.part}>
                {onEditPart ? (
                  <button
                    type="button"
                    onClick={() => onEditPart(card.part)}
                    aria-label={`Editar ${card.title}`}
                    className={cn(
                      className,
                      "w-full transition-[filter,transform] duration-200 hover:-translate-y-px hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-site-primary",
                    )}
                  >
                    {body}
                  </button>
                ) : (
                  <div className={className}>{body}</div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function blockOf(block?: StoryBlock) {
  return { text: block?.text ?? "", visible: block?.visible ?? true };
}

/* ---------- Productos ---------- */

/** El catálogo va en filas (lista o tabla) en vez de tarjetas. */
export function rowCatalog(site: Site): boolean {
  const { catalog } = layoutOf(site);
  return catalog === "lista" || catalog === "tabla";
}

/** Las tarjetas llenan una fila de alto fijo (mosaico y editorial) en vez de seguir la proporción de la foto. */
function fillsRow(layout: Layout) {
  return layout.catalog === "mosaico" || layout.catalog === "editorial";
}

const LOW_STOCK = 3;

function Badges({ product, layout }: { product: Product; layout: Layout }) {
  const featured = layout.badges.featured && product.featured;
  const low = layout.badges.lowStock && product.stock > 0 && product.stock <= LOW_STOCK;
  if (!featured && !low) return null;
  return (
    <span className="absolute top-[0.6em] left-[0.6em] flex flex-col items-start gap-[0.3em]">
      {featured && <span className="rounded-site bg-site-primary px-[0.6em] py-[0.2em] text-[0.7em] font-bold text-site-on-primary">Destacado</span>}
      {low && <span className="rounded-site bg-site-text px-[0.6em] py-[0.2em] text-[0.7em] font-bold text-site-background">Pocas unidades</span>}
    </span>
  );
}

/**
 * Tarjeta de producto. `children` se dibuja sobre la foto (el velo al pasar el cursor en la
 * página pública). La forma depende de la disposición: precio sobre la foto, pie, etiqueta…
 */
export function ProductTile({ site, product, children }: { site: Site; product: Product; children?: ReactNode }) {
  const layout = layoutOf(site);
  const { card } = layout;
  const fill = fillsRow(layout);
  const price = site.productsSettings.showPrices ? formatPrice(product.price) : null;
  const practice = layout.productPractices ? practiceLabels(product.practiceIds.slice(0, 1))[0] : undefined;

  const photo = (
    <div
      className={cn(
        "relative overflow-hidden bg-site-soft",
        fill ? "min-h-[7em] flex-1" : "aspect-(--site-photo-ratio)",
        card !== "contorno" && "rounded-site-card",
        card === "flotante" && fill && "min-h-[11em] @3xl:min-h-[15em]",
      )}
    >
      {product.photos[0] ? (
        // eslint-disable-next-line @next/next/no-img-element -- imagen local del comercio (data URL)
        <img src={product.photos[0]} alt="" className="absolute inset-0 size-full object-cover" />
      ) : (
        <span className="absolute inset-x-0 top-[40%] px-[0.5em] text-center text-[0.75em] text-site-muted">{product.name}</span>
      )}
      <Badges product={product} layout={layout} />
      {card === "flotante" && price && <span className={cn(wallPill, "absolute bottom-[0.6em] left-[0.6em]")}>{price}</span>}
      {card === "etiqueta" && price && (
        <span className="absolute top-[0.75em] right-[0.75em] flex rotate-3 items-center gap-[0.4em] rounded-[0.25em] border border-site-border bg-site-surface py-[0.3em] pr-[0.7em] pl-[0.5em] text-[0.8em] font-semibold shadow-sm">
          <span aria-hidden="true" className="size-[0.45em] rounded-full border border-site-border bg-site-background" />
          {price}
        </span>
      )}
      {children}
    </div>
  );

  if (card === "flotante") return <div className={cn("flex h-full flex-col", !fill && "justify-start")}>{photo}</div>;

  const name = <p className="text-[0.95em] leading-snug font-semibold">{product.name}</p>;
  const tag = practice && <SiteTag className="self-start">{practice}</SiteTag>;

  if (card === "contorno") {
    return (
      <div className="flex h-full flex-col overflow-hidden rounded-site-card border-2 border-site-text bg-site-surface shadow-[0.3em_0.3em_0_var(--site-text)]">
        {photo}
        <div className="flex flex-col gap-[0.2em] border-t-2 border-site-text p-[0.7em]">
          {name}
          {price && <p className="text-[1.15em] font-bold text-site-primary">{price}</p>}
        </div>
      </div>
    );
  }

  if (card === "forma") {
    return (
      <div className="flex h-full flex-col gap-[0.6em]">
        <div className={cn("relative pr-[0.5em] pb-[0.5em]", fill && "flex flex-1 flex-col")}>
          <span aria-hidden="true" className="absolute inset-0 top-[0.5em] left-[0.5em] rounded-site-card bg-site-secondary" />
          <div className={cn("relative", fill && "flex flex-1 flex-col")}>{photo}</div>
        </div>
        <div className="flex items-baseline justify-between gap-[0.5em]">
          {name}
          {price && <span className="text-[0.875em] font-bold">{price}</span>}
        </div>
      </div>
    );
  }

  if (card === "limpia") {
    return (
      <div className="flex h-full flex-col gap-[0.5em]">
        {photo}
        <div className="flex items-baseline justify-between gap-[0.75em]">
          {name}
          {price && <span className="shrink-0 text-[0.875em] text-site-muted">{price}</span>}
        </div>
        {tag}
      </div>
    );
  }

  // pie y etiqueta: la foto y debajo el nombre (en etiqueta, el precio cuelga de la foto).
  return (
    <div className="flex h-full flex-col gap-[0.4em]">
      {photo}
      <div className="flex flex-col gap-[0.15em]">
        <p className={cn("text-[0.95em] leading-snug font-semibold", card === "etiqueta" && "font-site-heading text-[1.05em] font-medium")}>{product.name}</p>
        {card === "pie" && price && <p className="text-[0.875em] text-site-muted">{price}</p>}
      </div>
      {tag}
    </div>
  );
}

/** Reparte los productos según la disposición: cuadrícula, mosaico, editorial, lista, tabla o capítulos. */
export function ProductsLayout({
  site,
  items,
  leading,
}: {
  site: Site;
  /** Cada producto ya envuelto (botón en la página pública, controles en el editor). */
  items: { product: Product; node: ReactNode }[];
  leading?: ReactNode;
}) {
  const layout = layoutOf(site);
  const { catalog } = layout;

  if (catalog === "lista" || catalog === "tabla") {
    return (
      <ul className="flex flex-col divide-y divide-site-border">
        {catalog === "tabla" && (
          <li aria-hidden="true" className="hidden pb-[0.5em] text-[0.75em] font-semibold text-site-muted @2xl:block">
            <div className={TABLE_COLUMNS}>
              <span />
              <span>Producto</span>
              <span>Categoría</span>
              <span>Disponibles</span>
              <span className="text-right">Precio</span>
              <span />
            </div>
          </li>
        )}
        {leading && <li className="pb-[0.75em]">{leading}</li>}
        {items.map(({ product, node }) => (
          <li key={product.id} className="py-[0.75em]">
            {node}
          </li>
        ))}
      </ul>
    );
  }

  if (catalog === "capitulos") return <Chapters site={site} items={items} leading={leading} />;

  const all: { key: string; node: ReactNode }[] = [
    ...(leading ? [{ key: "nuevo", node: leading }] : []),
    ...items.map(({ product, node }) => ({ key: product.id, node })),
  ];

  if (catalog === "editorial") {
    return (
      <ul className="grid auto-rows-[12em] grid-cols-12 gap-[1em] @3xl:auto-rows-[14em] @3xl:gap-[1.25em]">
        {all.map(({ key, node }, index) => (
          <li
            key={key}
            className={cn(
              index === 0 && "col-span-12 row-span-2 @3xl:col-span-7",
              (index === 1 || index === 2) && "col-span-6 @3xl:col-span-5",
              index > 2 && "col-span-6 @3xl:col-span-4",
            )}
          >
            {node}
          </li>
        ))}
      </ul>
    );
  }

  if (catalog === "mosaico") {
    // Sin espacio entre fotos cuando la disposición usa esquinas rectas (Ciudad).
    const tight = layout.rhythm.cardRadius === "recto";
    return (
      <ul className={cn("grid auto-rows-[11em] grid-cols-2 @3xl:auto-rows-[15em] @3xl:grid-cols-3 @7xl:auto-rows-[17em] @7xl:grid-cols-4", tight ? "gap-[0.2em]" : "gap-[0.5em]")}>
        {all.map(({ key, node }, index) => (
          <li key={key} className={cn(index % 5 === (leading ? 1 : 0) && "row-span-2")}>
            {node}
          </li>
        ))}
      </ul>
    );
  }

  const grid = {
    cuadricula: "grid-cols-2 gap-[1em] @3xl:grid-cols-3 @7xl:grid-cols-4",
    densa: "grid-cols-2 gap-[0.75em] @2xl:grid-cols-3 @4xl:grid-cols-4 @7xl:grid-cols-5",
    vertical: "grid-cols-2 gap-[1.25em] @3xl:grid-cols-3 @3xl:gap-[1.75em] @7xl:grid-cols-4",
  }[catalog];
  return (
    <ul className={cn("grid", grid)}>
      {all.map(({ key, node }) => (
        <li key={key}>{node}</li>
      ))}
    </ul>
  );
}

/** Capítulos: una fila por categoría (en la web, que no tiene categorías, una sola fila). */
function Chapters({ site, items, leading }: { site: Site; items: { product: Product; node: ReactNode }[]; leading?: ReactNode }) {
  const groups = [
    ...site.categories.map((category) => ({ id: category.id, name: category.name, items: items.filter(({ product }) => product.categoryId === category.id) })),
    { id: "otros", name: site.categories.length ? "Otros productos" : "", items: items.filter(({ product }) => !site.categories.some((category) => category.id === product.categoryId)) },
  ].filter((group) => group.items.length > 0);
  return (
    <div className="flex flex-col gap-[1.75em]">
      {leading && <div className="w-[11em]">{leading}</div>}
      {groups.map((group, index) => (
        <div key={group.id} className="flex flex-col gap-[0.75em]">
          {group.name && (
            <h3 className="flex items-baseline gap-[0.6em] border-b border-site-border pb-[0.4em] font-site-heading text-[1.25em] font-semibold">
              <span className="text-[0.75em] font-normal text-site-muted">Capítulo {index + 1}</span>
              {group.name}
            </h3>
          )}
          <ul className="-mx-[0.25em] flex snap-x gap-[1em] overflow-x-auto px-[0.25em] pb-[0.5em] [scrollbar-width:thin]">
            {group.items.map(({ product, node }) => (
              <li key={product.id} className="w-[11em] shrink-0 snap-start @3xl:w-[13em]">
                {node}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

const TABLE_COLUMNS = "grid items-center gap-x-[1em] @2xl:grid-cols-[2.75em_minmax(0,1fr)_10em_6.5em_6em_7.5em]";

/** Fila de producto (lista y tabla). En la tabla suma la categoría y las existencias. */
export function ServiceRow({ site, product, action }: { site: Site; product: Product; action?: ReactNode }) {
  const layout = layoutOf(site);
  const price = site.productsSettings.showPrices ? formatPrice(product.price) : null;
  const practice = layout.productPractices ? practiceLabels(product.practiceIds.slice(0, 1))[0] : undefined;
  const photoOf = (className: string) =>
    product.photos[0] ? (
      // eslint-disable-next-line @next/next/no-img-element -- imagen local del comercio (data URL)
      <img src={product.photos[0]} alt="" className={cn("shrink-0 rounded-site-card object-cover", className)} />
    ) : (
      <Placeholder className={cn("shrink-0 rounded-site-card", className)} />
    );

  if (layout.catalog === "tabla") {
    const category = site.categories.find((item) => item.id === product.categoryId)?.name ?? "Sin categoría";
    return (
      <div className={cn(TABLE_COLUMNS, "grid-cols-[2.75em_minmax(0,1fr)_auto] gap-y-[0.25em]")}>
        {photoOf("size-[2.75em] row-span-2 @2xl:row-span-1")}
        <div className="min-w-0">
          <p className="font-semibold">{product.name}</p>
          <p className="truncate text-[0.8em] text-site-muted @2xl:hidden">
            {category} · {product.stock === 0 ? "Agotado" : `${product.stock} disponibles`}
          </p>
        </div>
        <p className="hidden text-[0.875em] text-site-muted @2xl:block">
          <span className="sr-only">Categoría: </span>
          {category}
        </p>
        <p className={cn("hidden text-[0.875em] @2xl:block", product.stock === 0 ? "text-site-muted" : "text-site-text")}>
          <span className="sr-only">Disponibles: </span>
          {product.stock === 0 ? "Agotado" : product.stock}
        </p>
        <p className="text-right text-[0.875em] font-semibold tabular-nums">{price}</p>
        <div className="col-start-2 justify-self-start @2xl:col-start-auto @2xl:justify-self-end">{action}</div>
      </div>
    );
  }

  // Lista: foto grande en las disposiciones de foto cuadrada (Puro), pequeña en las demás.
  const big = layout.rhythm.photoRatio === "1/1";
  return (
    <div className={cn("flex items-center", big ? "gap-[1.5em]" : "gap-[1em]")}>
      {photoOf(big ? "size-[5em] @3xl:size-[7em]" : "size-[3.5em]")}
      <div className="flex min-w-0 flex-1 flex-col gap-[0.2em]">
        <p className={cn("font-semibold", big && "font-site-heading text-[1.1em]")}>{product.name}</p>
        <p className={cn("text-[0.875em] text-site-muted", big ? "line-clamp-2" : "truncate")}>{product.description}</p>
        {practice && <SiteTag className="self-start">{practice}</SiteTag>}
      </div>
      {price && <span className="text-[0.875em] font-semibold tabular-nums">{price}</span>}
      {action}
    </div>
  );
}

export function PracticesContent({ site }: { site: Site }) {
  const labels = practiceLabels(site.practiceIds);
  return (
    <div className="flex flex-col gap-[0.5em]">
      <p className="text-[1em] text-site-muted">{labels.length ? labels.join(" · ") : "Aún no has marcado prácticas."}</p>
      {site.practices.note && <p className="text-[0.875em] text-site-text">{site.practices.note}</p>}
      <p className="text-[0.75em] text-site-muted">Prácticas declaradas por el comercio.</p>
    </div>
  );
}

export function ContactContent({ site, whatsapp = true }: { site: Site; whatsapp?: boolean }) {
  const { contact } = site;
  const rows = [
    { label: "Dirección", value: contact.address },
    { label: "Horario", value: contact.schedule },
  ].filter((row) => row.value.trim());
  const socials = contact.socials.filter((social) => social.url.trim());
  return (
    <div className="flex flex-col gap-[1.25em] @3xl:flex-row">
      <div className="flex flex-1 flex-col items-start gap-[1em]">
        {rows.length > 0 && (
          <dl className="grid gap-x-[1.5em] gap-y-[0.5em] text-[0.875em] @xl:grid-cols-[auto_1fr]">
            {rows.map((row) => (
              <div key={row.label} className="contents">
                <dt className="text-site-muted">{row.label}</dt>
                <dd>{row.value}</dd>
              </div>
            ))}
          </dl>
        )}
        {socials.length > 0 && (
          <ul aria-label="Redes sociales" className="flex flex-wrap gap-[0.5em]">
            {socials.map((social) => (
              <li key={social.id}>
                <a href={social.url} target="_blank" rel="noreferrer" className={cn(wallPill, "transition-colors hover:bg-site-soft")}>
                  {getSocialNetwork(social.network).name}
                </a>
              </li>
            ))}
          </ul>
        )}
        {whatsapp && contact.whatsapp && (
          <a href={whatsappUrl(contact.whatsapp, contact.autoMessage)} target="_blank" rel="noreferrer" className={siteButton}>
            Escríbenos por WhatsApp
          </a>
        )}
      </div>
      {contact.showMap && <Placeholder label="Mapa" className="h-[10em] @3xl:w-[45%]" />}
    </div>
  );
}

/** Contenido de las secciones agregadas. `editor` muestra textos de ayuda cuando aún están vacías. */
export function ExtraContent({ section, editor = false }: { section: Section; editor?: boolean }) {
  const data = section.data ?? {};
  const peopleFirst = useLayout().hero === "collage";
  const empty = (text: string) => (editor ? <p className="text-[0.875em] text-site-muted">{text}</p> : null);

  switch (section.type) {
    case "resenas": {
      const reviews = (data.reviews ?? []).filter((review) => editor || review.visible);
      if (reviews.length === 0) return empty("Aún no tienes reseñas. Agrégalas a mano o comparte el enlace para pedirlas.");
      return (
        <ul className="grid gap-[0.75em] @2xl:grid-cols-3">
          {reviews.map((review, index) => (
            <li
              key={review.id}
              className={cn(
                "flex flex-col gap-[0.5em] rounded-site-card border border-site-border p-[1em]",
                // Las disposiciones centradas en las personas destacan la primera reseña.
                peopleFirst && index === 0 && "border-0 bg-site-soft p-[1.5em] @2xl:col-span-3",
                !review.visible && "opacity-50",
              )}
            >
              <Stars value={review.stars} />
              <p className={cn("text-[0.875em] text-site-muted", peopleFirst && index === 0 && "font-site-heading text-[1.3em] leading-snug text-site-text")}>“{review.text}”</p>
              <p className="mt-auto flex items-center gap-[0.5em] text-[0.875em] font-semibold">
                <span aria-hidden="true" className="grid size-[1.8em] place-items-center rounded-full bg-site-soft text-[0.8em] text-site-primary">
                  {review.name.charAt(0).toUpperCase()}
                </span>
                {review.name}
              </p>
            </li>
          ))}
        </ul>
      );
    }
    case "preguntas": {
      const faqs = (data.faqs ?? []).filter((faq) => faq.question.trim());
      if (faqs.length === 0) return empty("Agrega las preguntas que más te hacen tus clientes.");
      return <FaqList faqs={faqs} />;
    }
    case "ubicacion": {
      const location = data.location;
      if (!location || (!location.address.trim() && location.zones.length === 0)) return empty("Cuéntales dónde encontrarte o hasta dónde llegas.");
      const physical = location.mode === "fisico" && location.address.trim();
      const query = encodeURIComponent([location.address, location.city].filter(Boolean).join(", "));
      return (
        <div className="flex flex-col gap-[1.25em] @2xl:flex-row">
          {physical && <Placeholder label="Mapa" className="h-[10em] @2xl:h-auto @2xl:min-h-[11em] @2xl:w-1/2" />}
          <div className="flex flex-1 flex-col items-start gap-[0.6em]">
            {physical ? (
              <p className="font-semibold">{[location.address, location.city].filter(Boolean).join(", ")}</p>
            ) : (
              <p className="font-semibold">Solo domicilios{location.city ? ` · ${location.city}` : ""}</p>
            )}
            {location.schedule && <p className="text-[0.875em] text-site-muted">{location.schedule}</p>}
            {location.zones.length > 0 && (
              <p className="text-[0.875em] text-site-muted">Domicilios: {location.zones.join(", ")}</p>
            )}
            {physical && (
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${query}`}
                target="_blank"
                rel="noreferrer"
                className={cn(wallPill, "mt-[0.25em] transition-colors hover:bg-site-soft")}
              >
                Cómo llegar
              </a>
            )}
          </div>
        </div>
      );
    }
    case "aliados": {
      const allies = data.allies ?? [];
      if (allies.length === 0) return empty("Muestra los logos de quienes te apoyan o con quienes trabajas.");
      return (
        <ul className="grid grid-cols-2 gap-[0.75em] @2xl:grid-cols-4">
          {allies.map((ally) => {
            const logo = ally.logo ? (
              // eslint-disable-next-line @next/next/no-img-element -- imagen local del comercio (data URL)
              <img src={ally.logo} alt={`Logo de ${ally.name}`} className="h-[4em] w-full rounded-lg object-contain" />
            ) : (
              <Placeholder className="h-[4em] w-full" label={ally.name} />
            );
            return (
              <li key={ally.id} className="flex flex-col gap-[0.4em] text-center text-[0.875em]">
                {ally.url && !editor ? (
                  <a href={ally.url} target="_blank" rel="noreferrer" className="rounded-lg focus-visible:outline-2 focus-visible:outline-site-primary">
                    {logo}
                  </a>
                ) : (
                  logo
                )}
                {ally.logo && <span className="text-site-muted">{ally.name}</span>}
              </li>
            );
          })}
        </ul>
      );
    }
    case "equipo": {
      const team = data.team ?? [];
      if (team.length === 0) return empty("Presenta a las personas detrás de tu emprendimiento.");
      return (
        <ul className="grid grid-cols-2 gap-[1em] @2xl:grid-cols-4">
          {team.map((person) => (
            <li key={person.id} className="flex flex-col items-center gap-[0.4em] text-center">
              {person.photo ? (
                // eslint-disable-next-line @next/next/no-img-element -- imagen local del comercio (data URL)
                <img src={person.photo} alt="" className="size-[5em] rounded-full object-cover" />
              ) : (
                <Placeholder className="size-[5em] rounded-full" />
              )}
              <p className="text-[0.875em] font-semibold">{person.name}</p>
              <p className="text-[0.75em] text-site-muted">{person.role}</p>
            </li>
          ))}
        </ul>
      );
    }
    default: {
      const visual: Record<string, ReactNode> = {
        galeria: (
          <div className="grid auto-rows-[6em] grid-cols-3 gap-[0.5em] @3xl:auto-rows-[8em] @3xl:grid-cols-4">
            <Placeholder className="col-span-2 row-span-2" />
            <Placeholder />
            <Placeholder />
            <Placeholder className="hidden @3xl:grid" />
            <Placeholder className="hidden @3xl:grid" />
          </div>
        ),
        video: <Placeholder label="▶ Video" className="aspect-video" />,
      };
      return (
        <div className="flex flex-col gap-[1em]">
          {visual[section.type]}
          {(section.body || editor) && (
            <p className="max-w-[70ch] text-[1em] whitespace-pre-line text-site-muted">{section.body || "Escribe el contenido de esta sección."}</p>
          )}
        </div>
      );
    }
  }
}

/** Preguntas frecuentes: solo una abierta a la vez (al abrir otra, la anterior se cierra). */
function FaqList({ faqs }: { faqs: { id: string; question: string; answer: string }[] }) {
  const [openId, setOpenId] = useState<string | null>(faqs[0]?.id ?? null);
  return (
    <div className="flex flex-col divide-y divide-site-border rounded-site-card border border-site-border">
      {faqs.map((faq) => {
        const open = openId === faq.id;
        return (
          <details key={faq.id} open={open} className="group px-[1em] py-[0.75em]">
            <summary
              onClick={(event) => {
                // El estado decide cuál está abierta; así se cierra la anterior.
                event.preventDefault();
                setOpenId(open ? null : faq.id);
              }}
              className="flex cursor-pointer list-none items-center justify-between gap-[1em] font-semibold focus-visible:outline-2 focus-visible:outline-site-primary [&::-webkit-details-marker]:hidden"
            >
              {faq.question}
              <span aria-hidden="true" className="text-[1.2em] text-site-muted transition-transform duration-300 group-open:rotate-45">
                +
              </span>
            </summary>
            <p className="pt-[0.5em] text-[0.875em] text-site-muted">{faq.answer}</p>
          </details>
        );
      })}
    </div>
  );
}

function Stars({ value }: { value: number }) {
  return (
    <span role="img" aria-label={`${value} de 5 estrellas`} className="flex gap-[0.15em] text-site-primary">
      {[1, 2, 3, 4, 5].map((star) => (
        <span
          key={star}
          aria-hidden="true"
          className={cn("icono size-[1em]", star > value && "opacity-25")}
          style={{ maskImage: "url(/icons/star-fill.svg)", WebkitMaskImage: "url(/icons/star-fill.svg)" }}
        />
      ))}
    </span>
  );
}
