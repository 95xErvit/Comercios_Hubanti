import type { ReactNode } from "react";
import { getSocialNetwork, practiceLabels } from "@/lib/catalog";
import { cn } from "@/lib/cn";
import { formatPrice, whatsappUrl } from "@/lib/format";
import { profileLine } from "@/lib/site";
import { themeStyle } from "@/lib/theme";
import type { Product, Section, Site, SitePage, StoryBlock } from "@/lib/types";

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
  whatsapp = true,
}: {
  site: Site;
  coverAction?: ReactNode;
  profileAction?: ReactNode;
  /** La tienda puede quitar el botón de WhatsApp ("Configurar ventas"). */
  whatsapp?: boolean;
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
          {whatsapp && site.contact.whatsapp && (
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
  label,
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
}) {
  return (
    <section
      id={id}
      aria-label={label ?? (typeof title === "string" ? title : undefined)}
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
        <p className="text-[1em] whitespace-pre-line text-site-muted">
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
  const empty = (text: string) => (editor ? <p className="text-[0.875em] text-site-muted">{text}</p> : null);

  switch (section.type) {
    case "resenas": {
      const reviews = (data.reviews ?? []).filter((review) => editor || review.visible);
      if (reviews.length === 0) return empty("Aún no tienes reseñas. Agrégalas a mano o comparte el enlace para pedirlas.");
      return (
        <ul className="grid gap-[0.75em] @2xl:grid-cols-3">
          {reviews.map((review) => (
            <li key={review.id} className={cn("flex flex-col gap-[0.5em] rounded-lg border border-site-border p-[1em]", !review.visible && "opacity-50")}>
              <Stars value={review.stars} />
              <p className="text-[0.875em] text-site-muted">“{review.text}”</p>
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
      return (
        <div className="flex flex-col divide-y divide-site-border rounded-lg border border-site-border">
          {faqs.map((faq, index) => (
            <details key={faq.id} open={index === 0} className="group px-[1em] py-[0.75em]">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-[1em] font-semibold focus-visible:outline-2 focus-visible:outline-site-primary [&::-webkit-details-marker]:hidden">
                {faq.question}
                <span aria-hidden="true" className="text-[1.2em] text-site-muted transition-transform duration-300 group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="pt-[0.5em] text-[0.875em] text-site-muted">{faq.answer}</p>
            </details>
          ))}
        </div>
      );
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
            <p className="text-[1em] whitespace-pre-line text-site-muted">{section.body || "Escribe el contenido de esta sección."}</p>
          )}
        </div>
      );
    }
  }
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
