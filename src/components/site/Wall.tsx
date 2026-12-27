import type { ReactNode } from "react";
import { getSocialNetwork, practiceLabels } from "@/lib/catalog";
import { cn } from "@/lib/cn";
import { formatPrice, whatsappUrl } from "@/lib/format";
import { profileLine } from "@/lib/site";
import { themeStyle } from "@/lib/theme";
import type { Product, Section, Site, SitePage } from "@/lib/types";

/**
 * Piezas del "muro": la página del comercio tal como la ven sus clientes.
 * El editor las envuelve con controles de edición; la página publicada las usa tal cual.
 * Dentro del muro las medidas van en em para que "Tamaño del texto" escale todo.
 */

/** Contenedor con el estilo del comercio (paleta, tipografía, forma de botones). */
export function WallTheme({ site, className, children }: { site: Site; className?: string; children: ReactNode }) {
  return (
    <div style={themeStyle(site.style)} className={cn("tema-sitio @container font-site-body text-site-text", className)}>
      {children}
    </div>
  );
}

export const wallCard = "rounded-xl border border-site-border bg-site-surface";

/** Botón con la forma elegida por el comercio. */
export const siteButton =
  "inline-flex items-center justify-center gap-2 rounded-site bg-site-primary px-[1.25em] py-[0.7em] text-[0.875em] font-semibold text-site-on-primary transition-[filter,border-radius,transform] duration-300 hover:-translate-y-px hover:brightness-110 active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-site-primary";

/** Botón secundario (borde con el color principal). */
export const siteButtonOutline =
  "inline-flex items-center justify-center gap-2 rounded-site border border-site-primary bg-site-surface px-[1.25em] py-[0.7em] text-[0.875em] font-semibold text-site-primary transition-[background-color,border-radius,transform] duration-300 hover:-translate-y-px hover:bg-site-soft active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-site-primary";

/** Píldora blanca del muro ("Botón píldora" del Figma). */
export const wallPill =
  "inline-flex shrink-0 items-center rounded-full border border-site-border bg-site-surface px-[0.875em] py-[0.5em] text-[0.875em] font-semibold text-site-text whitespace-nowrap";

export function SiteTag({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center rounded px-[0.5em] py-[0.125em] text-[0.75em] font-light whitespace-nowrap bg-site-soft text-site-primary">
      {children}
    </span>
  );
}

/* ---------- Perfil: portada y logo ---------- */

export function WallProfile({
  site,
  coverAction,
  profileAction,
}: {
  site: Site;
  coverAction?: ReactNode;
  profileAction?: ReactNode;
}) {
  const centered = site.template === "servicios";
  const { profile } = site;
  return (
    <section aria-label="Perfil del negocio" className={cn(wallCard, "overflow-hidden")}>
      <div className="relative flex h-[10em] items-end justify-end bg-site-soft p-[1em] @3xl:h-[15em]">
        {profile.coverImage && (
          // eslint-disable-next-line @next/next/no-img-element -- imagen local del comercio (data URL)
          <img src={profile.coverImage} alt="" className="absolute inset-0 size-full object-cover" />
        )}
        {coverAction && <div className="relative">{coverAction}</div>}
      </div>
      <div
        className={cn(
          "flex flex-col gap-[1.25em] px-[1.5em] pb-[1.5em]",
          centered ? "items-center text-center" : "@3xl:flex-row @3xl:items-end",
        )}
      >
        <div
          className={cn(
            "relative -mt-[3em] grid size-[6em] shrink-0 place-items-center overflow-hidden rounded-full border-4 border-site-surface bg-site-primary text-[0.875em] font-semibold text-site-on-primary @3xl:size-[8em]",
            !centered && "@3xl:mt-0",
          )}
        >
          {profile.logoImage ? (
            // eslint-disable-next-line @next/next/no-img-element -- imagen local del comercio (data URL)
            <img src={profile.logoImage} alt={`Logo de ${profile.name}`} className="size-full object-cover" />
          ) : (
            <span>{profile.name ? profile.name.slice(0, 2).toUpperCase() : "Tu logo"}</span>
          )}
        </div>
        <div className={cn("flex min-w-0 flex-1 flex-col gap-[0.375em] @3xl:pt-[1em]", centered && "items-center")}>
          <h1 className="font-site-heading text-[1.6em] leading-tight font-medium @3xl:text-[2em]">
            {profile.name || "Tu negocio"}
          </h1>
          <p className="text-[0.875em] text-site-muted">{profileLine(site)}</p>
          {profile.bio && <p className="text-[0.875em] text-site-text">{profile.bio}</p>}
          {site.practiceIds.length > 0 && (
            <ul aria-label="Prácticas declaradas" className={cn("flex flex-wrap gap-[0.5em]", centered && "justify-center")}>
              {practiceLabels(site.practiceIds.slice(0, 3)).map((label) => (
                <li key={label}>
                  <SiteTag>{label}</SiteTag>
                </li>
              ))}
            </ul>
          )}
          {site.contact.whatsapp && (
            <a
              href={whatsappUrl(site.contact.whatsapp, site.contact.autoMessage)}
              target="_blank"
              rel="noreferrer"
              className={cn(siteButton, "mt-[0.5em] self-start", centered && "self-center")}
            >
              <WhatsAppMark />
              Pedir por WhatsApp
            </a>
          )}
        </div>
        {profileAction}
      </div>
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

/* ---------- Pestañas (web completa) ---------- */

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
  return (
    <div className={cn(wallCard, "flex items-center gap-[1em] px-[1.5em]")}>
      <nav aria-label="Páginas" className="flex min-w-0 flex-1 gap-[1.5em] overflow-x-auto [scrollbar-width:none]">
        {pages.map((page) => {
          const active = page.id === activeId;
          return renderTab(
            page,
            active,
            cn(
              "-mb-px shrink-0 border-b-[3px] px-[0.25em] py-[1em] text-[1em] whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-site-primary",
              active ? "border-site-primary font-semibold text-site-primary" : "border-transparent text-site-muted hover:text-site-text",
            ),
          );
        })}
      </nav>
      {action}
    </div>
  );
}

/* ---------- Tarjeta de sección ---------- */

export function SectionCard({
  title,
  meta,
  actions,
  editing,
  muted,
  children,
  id,
}: {
  title: ReactNode;
  meta?: ReactNode;
  actions?: ReactNode;
  editing?: boolean;
  muted?: boolean;
  children: ReactNode;
  id?: string;
}) {
  return (
    <section
      id={id}
      aria-label={typeof title === "string" ? title : undefined}
      className={cn(
        "flex scroll-mt-6 flex-col gap-[1em] rounded-xl bg-site-surface p-[1.25em] transition-[border-color,opacity] @3xl:p-[1.6em]",
        editing ? "border-2 border-verde" : "border border-site-border",
        muted && "opacity-60",
      )}
    >
      <div className="flex flex-wrap items-center gap-[0.75em]">
        <h2 className="font-site-heading text-[1.35em] leading-tight font-semibold @3xl:text-[1.5em]">{title}</h2>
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

export function StoryContent({ section }: { section: Section }) {
  return (
    <div className="flex flex-col gap-[1.25em] @2xl:flex-row">
      {section.image ? (
        // eslint-disable-next-line @next/next/no-img-element -- imagen local del comercio (data URL)
        <img src={section.image} alt="" className="aspect-[220/140] w-full rounded-lg object-cover @2xl:w-[14em] @2xl:shrink-0" />
      ) : (
        <Placeholder label="Foto" className="aspect-[220/140] w-full @2xl:w-[14em] @2xl:shrink-0" />
      )}
      <p className="text-[1em] whitespace-pre-line text-site-muted">
        {section.body || "Cuéntale a la gente quién eres y por qué haces lo que haces."}
      </p>
    </div>
  );
}

export function ProductTile({ site, product, children }: { site: Site; product: Product; children?: ReactNode }) {
  return (
    <div className="relative h-full min-h-[11em] overflow-hidden rounded-lg bg-site-soft @3xl:min-h-[15em]">
      {product.photos[0] ? (
        // eslint-disable-next-line @next/next/no-img-element -- imagen local del comercio (data URL)
        <img src={product.photos[0]} alt="" className="absolute inset-0 size-full object-cover" />
      ) : (
        <span className="absolute inset-x-0 top-[40%] text-center text-[0.75em] text-site-muted">{product.name}</span>
      )}
      {site.productsSettings.showPrices && (
        <span className={cn(wallPill, "absolute bottom-[0.6em] left-[0.6em]")}>{formatPrice(product.price)}</span>
      )}
      {children}
    </div>
  );
}

/** Grilla tipo Instagram (Alimentos), mosaico (Artesanía) o lista (Servicios). */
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
  if (site.template === "servicios") {
    return (
      <ul className="flex flex-col divide-y divide-site-border">
        {leading && <li className="pb-[0.75em]">{leading}</li>}
        {items.map(({ product, node }) => (
          <li key={product.id} className="py-[0.75em]">
            {node}
          </li>
        ))}
      </ul>
    );
  }
  const mosaic = site.template === "artesania";
  return (
    <ul className={cn("grid grid-cols-2 gap-[0.5em] @3xl:grid-cols-3", mosaic && "auto-rows-[11em] @3xl:auto-rows-[15em]")}>
      {leading && <li>{leading}</li>}
      {items.map(({ product, node }, index) => (
        <li key={product.id} className={cn(mosaic && index % 5 === 0 && "row-span-2")}>
          {node}
        </li>
      ))}
    </ul>
  );
}

export function ServiceRow({ site, product, action }: { site: Site; product: Product; action?: ReactNode }) {
  return (
    <div className="flex items-center gap-[1em]">
      {product.photos[0] ? (
        // eslint-disable-next-line @next/next/no-img-element -- imagen local del comercio (data URL)
        <img src={product.photos[0]} alt="" className="size-[3.5em] shrink-0 rounded-lg object-cover" />
      ) : (
        <Placeholder className="size-[3.5em] shrink-0" />
      )}
      <div className="min-w-0 flex-1">
        <p className="font-semibold">{product.name}</p>
        <p className="truncate text-[0.875em] text-site-muted">{product.description}</p>
      </div>
      {site.productsSettings.showPrices && <span className="text-[0.875em] font-semibold">{formatPrice(product.price)}</span>}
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

export function ContactContent({ site }: { site: Site }) {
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
        {contact.whatsapp && (
          <a href={whatsappUrl(contact.whatsapp, contact.autoMessage)} target="_blank" rel="noreferrer" className={siteButton}>
            Escríbenos por WhatsApp
          </a>
        )}
      </div>
      {contact.showMap && <Placeholder label="Mapa" className="h-[10em] @3xl:w-[45%]" />}
    </div>
  );
}

export function ExtraContent({ section }: { section: Section }) {
  const visual: Record<string, ReactNode> = {
    galeria: (
      <div className="grid grid-cols-3 gap-[0.5em]">
        <Placeholder className="col-span-2 row-span-2 aspect-square" />
        <Placeholder className="aspect-square" />
        <Placeholder className="aspect-square" />
      </div>
    ),
    video: <Placeholder label="▶ Video" className="aspect-video" />,
    ubicacion: <Placeholder label="Mapa" className="h-[10em]" />,
    equipo: (
      <div className="flex gap-[0.75em]">
        {[1, 2, 3].map((item) => (
          <Placeholder key={item} className="size-[4em] rounded-full" />
        ))}
      </div>
    ),
    aliados: (
      <div className="flex flex-wrap gap-[0.75em]">
        {[1, 2, 3, 4].map((item) => (
          <Placeholder key={item} className="h-[3em] w-[6em]" />
        ))}
      </div>
    ),
  };
  return (
    <div className="flex flex-col gap-[1em]">
      {visual[section.type]}
      <p className="text-[1em] whitespace-pre-line text-site-muted">{section.body || "Escribe el contenido de esta sección."}</p>
    </div>
  );
}
