"use client";

import { cn } from "@/lib/cn";
import { Icon } from "./Icon";

/** Aviso verde de éxito ("Component 8" del Figma), con cierre opcional. */
export function SuccessAlert({
  title,
  description,
  onClose,
  className,
}: {
  title: string;
  description?: string;
  onClose?: () => void;
  className?: string;
}) {
  return (
    <div role="status" className={cn("flex items-start gap-2 rounded-lg bg-exito-fondo p-2 text-exito", className)}>
      <Icon name="check-circle" className="mt-0.5" />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5 leading-normal">
        <p className="font-titulo text-xs font-semibold">{title}</p>
        {description && <p className="text-[10px] font-light">{description}</p>}
      </div>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar aviso"
          className="-m-1 grid size-6 place-items-center rounded transition-colors hover:bg-exito/10 focus-visible:outline-2 focus-visible:outline-exito"
        >
          <Icon name="x" />
        </button>
      )}
    </div>
  );
}

/** Bienvenida del inicio del panel: verde claro con borde verde y carita rosa. */
export function WelcomeAlert({ title, description, className }: { title: string; description: string; className?: string }) {
  return (
    <div className={cn("flex items-start gap-2 rounded-lg border border-verde bg-verde-claro p-4", className)}>
      <Icon name="smiley" className="size-8 text-rosa" />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5 leading-normal text-gris-900">
        <p className="font-titulo text-xs font-semibold">{title}</p>
        <p className="text-[10px] font-light">{description}</p>
      </div>
    </div>
  );
}
