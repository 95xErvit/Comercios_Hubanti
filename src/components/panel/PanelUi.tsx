import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";

export interface Crumb {
  label: string;
  /** Sin enlace = página actual. */
  href?: string;
}

/** Migas de pan: dónde está parado el comercio dentro del menú lateral. */
export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Estás en" className="animar-entrada">
      <ol className="flex flex-wrap items-center gap-1.5 text-[13px]">
        <li className="flex items-center">
          <Link
            href="/admin"
            aria-label="Inicio del panel"
            className="grid size-7 place-items-center rounded-full text-gris-700 transition-colors hover:bg-white hover:text-verde focus-visible:outline-2 focus-visible:outline-verde"
          >
            <Icon name="house" className="size-4" />
          </Link>
        </li>
        {items.map((item, index) => {
          const last = index === items.length - 1;
          return (
            <li key={`${item.label}-${index}`} className="flex min-w-0 items-center gap-1.5">
              <Icon name="caret-right" className="size-3 text-gris-500" />
              {item.href && !last ? (
                <Link
                  href={item.href}
                  className="rounded-full px-2 py-1 text-gris-700 transition-colors hover:bg-white hover:text-verde focus-visible:outline-2 focus-visible:outline-verde"
                >
                  {item.label}
                </Link>
              ) : (
                <span
                  aria-current={last ? "page" : undefined}
                  className={cn("truncate rounded-full px-2.5 py-1", last ? "bg-verde-claro font-semibold text-verde" : "text-gris-700")}
                >
                  {item.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/** Título de cada pantalla del panel (Montserrat 48) con sus migas de pan y acciones. */
export function PageTitle({
  title,
  description,
  actions,
  breadcrumbs,
}: {
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
  breadcrumbs?: Crumb[];
}) {
  return (
    <div className="flex flex-col gap-4">
      {breadcrumbs && <Breadcrumbs items={breadcrumbs} />}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-titulo text-[34px] leading-tight xl:text-[40px] font-semibold text-gris-900">{title}</h1>
        {actions && <div className="flex flex-wrap items-center gap-4">{actions}</div>}
      </div>
      {description && <p className="max-w-[760px] text-[15px] text-gris-700">{description}</p>}
    </div>
  );
}

/** Tarjeta blanca del panel: borde gris, radio 12, título Montserrat 24. */
export function PanelCard({
  title,
  meta,
  actions,
  children,
  className,
  titleAs: Title = "h2",
}: {
  title?: ReactNode;
  meta?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  titleAs?: "h2" | "h3";
}) {
  return (
    <section className={cn("flex flex-col gap-4 rounded-xl border border-gris-300 bg-white p-6 transition-shadow duration-300 hover:shadow-[0_6px_24px_-12px_rgb(43_44_43/0.18)]", className)}>
      {(title || actions) && (
        <div className="flex flex-wrap items-center gap-2.5">
          {title && <Title className="font-titulo text-2xl leading-tight font-semibold text-gris-900">{title}</Title>}
          {meta}
          {actions && <div className="ml-auto flex items-center gap-2">{actions}</div>}
        </div>
      )}
      {children}
    </section>
  );
}

/** Subtítulo dentro de una tarjeta (Inter SemiBold 14). */
export function CardLabel({ children, as: As = "h3" }: { children: ReactNode; as?: "h3" | "p" | "legend" }) {
  return <As className="text-sm font-semibold text-gris-900">{children}</As>;
}
