"use client";

import { useId, type ReactNode } from "react";
import { pillClass, type PillVariant } from "@/components/ui/Pill";

/** Píldora que abre el selector de archivos ("Cambiar portada", "Subir logo"). */
export function FilePill({
  children,
  onFile,
  variant = "blanca",
  accept = "image/png,image/jpeg,image/webp",
  className,
}: {
  children: ReactNode;
  onFile: (file: File) => void;
  variant?: PillVariant;
  accept?: string;
  className?: string;
}) {
  const id = useId();
  return (
    <label
      htmlFor={id}
      className={pillClass(variant, `cursor-pointer has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-verde ${className ?? ""}`)}
    >
      {children}
      <input
        id={id}
        type="file"
        accept={accept}
        className="sr-only"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) onFile(file);
          event.target.value = "";
        }}
      />
    </label>
  );
}
