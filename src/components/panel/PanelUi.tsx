import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Título de cada pantalla del panel (Montserrat 48) con sus acciones a la derecha. */
export function PageTitle({
  title,
  description,
  actions,
}: {
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-titulo text-5xl leading-tight font-semibold text-gris-900">{title}</h1>
        {actions && <div className="flex flex-wrap items-center gap-4">{actions}</div>}
      </div>
      {description && <p className="text-base text-gris-700">{description}</p>}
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
    <section className={cn("flex flex-col gap-4 rounded-xl border border-gris-300 bg-white p-6", className)}>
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
