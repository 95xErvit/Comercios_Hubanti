import Link from "next/link";
import type { ReactNode } from "react";
import { Icon, type IconName } from "@/components/ui/Icon";
import { getSocialNetwork } from "@/lib/catalog";
import { cn } from "@/lib/cn";
import { formatPhone, whatsappUrl } from "@/lib/format";
import { isMultiPage, menuPages, showsWhatsapp } from "@/lib/site";
import { getFooter } from "@/lib/theme";
import type { Site, SitePage } from "@/lib/types";
import { LegalLinks } from "./LegalLinks";
import { siteButton } from "./Wall";

/**
 * Pie de página del comercio. Cuatro plantillas (Columnas, Clásico, Llamado, Mínimo);
 * todas usan solo los tokens de la paleta, así se adaptan a los colores que elija el cliente.
 * Medidas en em: el "Tamaño del texto" también lo escala.
 */
export function SiteFooter({
  site,
  hrefForPage,
  framed = false,
  action,
}: {
  site: Site;
  /** Dirección de cada pestaña en la página publicada. Sin ella (editor) se muestran como texto. */
  hrefForPage?: (page: SitePage) => string;
  /** En el editor el pie se dibuja como una tarjeta más del muro. */
  framed?: boolean;
  /** Controles del editor ("Editar pie de página"), encima del pie. */
  action?: ReactNode;
}) {
  const footer = getFooter(site.style.footerId);
  const props = { site, hrefForPage };
  return (
    <footer
      aria-label="Pie de página"
      className={cn("font-site-body", framed && "overflow-hidden rounded-xl border border-site-border")}
    >
      {action && (
        <div className="flex flex-wrap items-center gap-[0.75em] border-b border-site-border bg-site-surface px-[1.25em] py-[0.75em]">
          <p className="font-site-heading text-[1.1em] font-semibold text-site-text">Pie de página</p>
          <p className="text-[0.75em] text-site-muted">Contacto, redes, menú y documentos legales</p>
          <div className="ml-auto flex gap-[0.5em] font-sans">{action}</div>
        </div>
      )}
      {footer.id === "columnas" && <ColumnsFooter {...props} />}
      {footer.id === "clasico" && <ClassicFooter {...props} />}
      {footer.id === "llamado" && <CallFooter {...props} />}
      {footer.id === "minimal" && <MinimalFooter {...props} />}
    </footer>
  );
}

type FooterProps = { site: Site; hrefForPage?: (page: SitePage) => string };

const inner = "mx-auto w-full max-w-[1000px] px-[1.5em]";
const year = new Date().getFullYear();

/* ---------- Piezas comunes ---------- */

function socialLinks(site: Site): { label: string; href: string; icon: IconName }[] {
  const { contact } = site;
  const links: { label: string; href: string; icon: IconName }[] = contact.socials
    .filter((social) => social.url.trim())
    .map((social) => {
      const network = getSocialNetwork(social.network);
      const url = social.url.trim();
      return { label: network.name, href: /^https?:\/\//.test(url) ? url : `https://${url}`, icon: network.icon };
    });
  if (contact.whatsapp.trim() && showsWhatsapp(site)) {
    links.push({ label: "WhatsApp", href: whatsappUrl(contact.whatsapp, contact.autoMessage), icon: "whatsapp-logo" });
  }
  return links;
}

function Socials({ site, className, itemClass }: { site: Site; className?: string; itemClass: string }) {
  const links = socialLinks(site);
  if (!links.length) return null;
  return (
    <ul aria-label="Redes sociales" className={cn("flex gap-[0.5em]", className)}>
      {links.map((link, index) => (
        <li key={`${link.label}-${index}`}>
          <a
            href={link.href}
            target="_blank"
            rel="noreferrer"
            aria-label={link.label}
            className={cn(
              "grid size-[2.4em] place-items-center rounded-full transition-[transform,background-color,opacity] duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2",
              itemClass,
            )}
          >
            <Icon name={link.icon} className="size-[1.1em]" />
          </a>
        </li>
      ))}
    </ul>
  );
}

function PageLinks({ site, hrefForPage, className, linkClass }: FooterProps & { className?: string; linkClass: string }) {
  const pages = footerPages(site);
  if (!pages.length) return null;
  return (
    <ul className={className}>
      {pages.map((page) => (
        <li key={page.id}>
          {hrefForPage ? (
            <Link href={hrefForPage(page)} className={cn("transition-opacity hover:opacity-100", linkClass)}>
              {page.name}
            </Link>
          ) : (
            <span className={linkClass}>{page.name}</span>
          )}
        </li>
      ))}
    </ul>
  );
}

/** Páginas que se listan en el pie (se pueden ocultar desde "Editar pie de página"). */
function footerPages(site: Site): SitePage[] {
  return isMultiPage(site) && site.footer.showMenu ? menuPages(site) : [];
}

function Logo({ site, className }: { site: Site; className?: string }) {
  return (
    <span className={cn("grid size-[3em] shrink-0 place-items-center overflow-hidden rounded-full text-[0.8em] font-semibold", className)}>
      {site.profile.logoImage ? (
        // eslint-disable-next-line @next/next/no-img-element -- imagen local del comercio (data URL)
        <img src={site.profile.logoImage} alt="" className="size-full object-cover" />
      ) : (
        site.profile.name.slice(0, 2).toUpperCase() || "TU"
      )}
    </span>
  );
}

function Credit({ className }: { className?: string }) {
  return (
    <p className={cn("text-[0.75em]", className)}>
      Página creada con{" "}
      <Link href="/" className="font-semibold underline-offset-4 hover:underline">
        Hubanti
      </Link>
    </p>
  );
}

function ContactLines({ site, className, inline = false }: { site: Site; className?: string; inline?: boolean }) {
  const { contact } = site;
  const rows: { icon: IconName; text: string }[] = [
    { icon: "whatsapp-logo", text: contact.whatsapp ? formatPhone(contact.whatsapp) : "" },
    { icon: "map-pin", text: contact.address },
    { icon: "clock", text: contact.schedule },
  ].filter((row): row is { icon: IconName; text: string } => Boolean(row.text.trim()));
  if (!rows.length) return null;
  return (
    <ul
      aria-label="Contacto"
      className={cn(
        "flex text-[0.875em]",
        inline ? "flex-wrap gap-x-[1.75em] gap-y-[0.5em]" : "flex-col gap-[0.6em]",
        className,
      )}
    >
      {rows.map((row) => (
        <li key={row.icon} className="flex items-start gap-[0.6em]">
          <Icon name={row.icon} className="mt-[0.15em] size-[1.1em]" />
          {row.text}
        </li>
      ))}
    </ul>
  );
}

function Heading({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn("mb-[0.9em] text-[0.75em] font-semibold tracking-[0.12em] uppercase", className)}>{children}</p>;
}

/* ---------- 1 · Columnas: fondo del color principal ---------- */

function ColumnsFooter({ site, hrefForPage }: FooterProps) {
  const hasPages = footerPages(site).length > 0;
  return (
    <div className="bg-site-primary text-site-on-primary">
      <div className={cn(inner, "grid gap-[2em] py-[2.5em] @3xl:grid-cols-[1.4fr_1fr_1fr]")}>
        <div className="flex flex-col items-start gap-[1em]">
          <div className="flex items-center gap-[0.75em]">
            <Logo site={site} className="bg-site-on-primary text-site-primary" />
            <p className="font-site-heading text-[1.25em] font-semibold">{site.profile.name}</p>
          </div>
          {site.profile.bio && <p className="max-w-[28em] text-[0.875em] opacity-80">{site.profile.bio}</p>}
          <Socials site={site} itemClass="bg-site-on-primary/12 hover:bg-site-on-primary/22 focus-visible:outline-site-on-primary" />
        </div>
        {hasPages && (
          <div>
            <Heading className="opacity-70">Explora</Heading>
            <PageLinks site={site} hrefForPage={hrefForPage} className="flex flex-col gap-[0.5em] text-[0.875em]" linkClass="opacity-85" />
          </div>
        )}
        <div className={cn(!hasPages && "@3xl:col-span-2")}>
          <Heading className="opacity-70">Contacto</Heading>
          <ContactLines site={site} className="opacity-90" />
        </div>
      </div>
      <div className="border-t border-site-on-primary/15">
        <div className={cn(inner, "flex flex-wrap items-center justify-between gap-[0.5em] py-[1em] opacity-75")}>
          <p className="text-[0.75em]">
            © {year} {site.profile.name}
          </p>
          <LegalLinks site={site} linkClass="focus-visible:outline-site-on-primary" />
          <Credit />
        </div>
      </div>
    </div>
  );
}

/* ---------- 2 · Clásico: superficie clara con borde ---------- */

function ClassicFooter({ site, hrefForPage }: FooterProps) {
  return (
    <div className="border-t border-site-border bg-site-surface text-site-text">
      <div className={cn(inner, "flex flex-col gap-[1.5em] py-[2em] @3xl:flex-row @3xl:items-center @3xl:justify-between")}>
        <div className="flex items-center gap-[0.9em]">
          <Logo site={site} className="bg-site-primary text-site-on-primary" />
          <div>
            <p className="font-site-heading text-[1.1em] font-semibold">{site.profile.name}</p>
            <p className="text-[0.8em] text-site-muted">{site.profile.city}</p>
          </div>
        </div>
        <PageLinks
          site={site}
          hrefForPage={hrefForPage}
          className="flex flex-wrap gap-x-[1.5em] gap-y-[0.5em] text-[0.875em]"
          linkClass="text-site-muted hover:text-site-primary"
        />
        <Socials site={site} itemClass="border border-site-border text-site-primary hover:bg-site-soft focus-visible:outline-site-primary" />
      </div>
      <div className={cn(inner, "pb-[1.5em] text-site-muted")}>
        <ContactLines site={site} inline />
      </div>
      <div className={cn(inner, "flex flex-wrap justify-between gap-[0.5em] border-t border-site-border py-[1em] text-site-muted")}>
        <p className="text-[0.75em]">
          © {year} {site.profile.name}. Prácticas declaradas por el comercio.
        </p>
        <LegalLinks site={site} linkClass="hover:text-site-primary focus-visible:outline-site-primary" />
        <Credit />
      </div>
    </div>
  );
}

/* ---------- 3 · Llamado: invita a escribir ---------- */

function CallFooter({ site, hrefForPage }: FooterProps) {
  const { contact } = site;
  return (
    <div className="bg-site-soft text-site-text">
      <div className={cn(inner, "flex flex-col items-start gap-[1.25em] py-[2.5em] @3xl:flex-row @3xl:items-center @3xl:justify-between")}>
        <div className="flex max-w-[32em] flex-col gap-[0.5em]">
          <p className="font-site-heading text-[1.6em] leading-tight font-semibold text-site-primary @3xl:text-[2em]">
            ¿Te antojaste de algo?
          </p>
          <p className="text-[0.95em] text-site-muted">Escríbenos y te respondemos con gusto. Hacemos entregas y pedidos especiales.</p>
          <ContactLines site={site} inline className="mt-[0.5em] text-site-muted" />
        </div>
        {contact.whatsapp && (
          <a href={whatsappUrl(contact.whatsapp, contact.autoMessage)} target="_blank" rel="noreferrer" className={cn(siteButton, "text-[1em]")}>
            <Icon name="whatsapp-logo" className="size-[1.2em]" />
            Escríbenos por WhatsApp
          </a>
        )}
      </div>
      <div className="bg-site-primary/8">
        <div className={cn(inner, "flex flex-wrap items-center justify-between gap-[1em] py-[1.1em]")}>
          <p className="font-site-heading font-semibold">{site.profile.name}</p>
          <PageLinks
            site={site}
            hrefForPage={hrefForPage}
            className="flex flex-wrap gap-x-[1.25em] gap-y-[0.4em] text-[0.85em]"
            linkClass="text-site-muted hover:text-site-primary"
          />
          <Socials site={site} itemClass="bg-site-surface text-site-primary hover:bg-site-background focus-visible:outline-site-primary" />
        </div>
      </div>
      <div className={cn(inner, "flex flex-wrap items-center justify-between gap-[0.5em] py-[0.9em] text-site-muted")}>
        <LegalLinks site={site} linkClass="hover:text-site-primary focus-visible:outline-site-primary" />
        <Credit />
      </div>
    </div>
  );
}

/* ---------- 4 · Mínimo: centrado ---------- */

function MinimalFooter({ site, hrefForPage }: FooterProps) {
  return (
    <div className="bg-site-background text-site-text">
      <div className={cn(inner, "flex flex-col items-center gap-[1em] py-[2.25em] text-center")}>
        <span aria-hidden="true" className="h-[3px] w-[2.5em] rounded-full bg-site-secondary" />
        <p className="font-site-heading text-[1.35em] font-semibold">{site.profile.name}</p>
        <PageLinks
          site={site}
          hrefForPage={hrefForPage}
          className="flex flex-wrap justify-center gap-x-[1.5em] gap-y-[0.4em] text-[0.875em]"
          linkClass="text-site-muted hover:text-site-primary"
        />
        <Socials site={site} className="justify-center" itemClass="text-site-primary hover:bg-site-soft focus-visible:outline-site-primary" />
        <ContactLines site={site} inline className="justify-center text-site-muted" />
        <div className="flex flex-col items-center gap-[0.25em] text-site-muted">
          <p className="text-[0.75em]">
            © {year} {site.profile.name}
          </p>
          <LegalLinks site={site} className="flex justify-center" linkClass="hover:text-site-primary focus-visible:outline-site-primary" />
          <Credit />
        </div>
      </div>
    </div>
  );
}
