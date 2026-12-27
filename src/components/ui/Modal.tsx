"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Icon } from "./Icon";

/**
 * Ventana modal del Figma ("Editar perfil", "Agregar sección", "Agregar página").
 * Usa <dialog> nativo: atrapa el foco, cierra con Escape y devuelve el foco al cerrar.
 */
export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  className,
  placement = "center",
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
  /** "right": panel lateral a la derecha, de alto completo (carrito de la tienda). */
  placement?: "center" | "right";
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className={cn(
        placement === "right"
          ? "panel-lateral my-0 mr-0 ml-auto h-dvh max-h-dvh w-full max-w-[420px] overflow-y-auto rounded-l-2xl bg-white p-0 text-gris-900 shadow-2xl"
          : "m-auto max-h-[calc(100dvh-48px)] w-[calc(100%-32px)] max-w-[658px] overflow-y-auto rounded-2xl bg-white p-0 text-gris-900 shadow-2xl",
        className,
      )}
    >
      {open && (
        <div className={cn("flex flex-col gap-5 p-7", placement === "right" ? "min-h-full" : "animar-fundido")}>
          <div className="flex items-start justify-between gap-4">
            <div className="flex flex-col gap-3">
              <h2 id={titleId} className="font-titulo text-[26px] leading-tight font-medium">
                {title}
              </h2>
              {description && <p className="text-xs text-gris-700">{description}</p>}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar"
              className="grid size-8 shrink-0 place-items-center rounded-full text-gris-700 transition-colors hover:bg-gris-100 focus-visible:outline-2 focus-visible:outline-verde"
            >
              <Icon name="x" className="size-5" />
            </button>
          </div>
          {children}
          {footer && <div className="flex flex-wrap justify-end gap-3">{footer}</div>}
        </div>
      )}
    </dialog>
  );
}
