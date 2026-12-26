"use client";

import { useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/cn";
import { Icon } from "./Icon";

/**
 * Campos ("inputs" del Figma): etiqueta Inter 14, caja gris de 48 px con ícono,
 * texto de ayuda debajo. Los errores reemplazan la ayuda.
 */

interface FieldShellProps {
  id: string;
  label: string;
  hint?: ReactNode;
  error?: string;
  className?: string;
  children: ReactNode;
}

function FieldShell({ id, label, hint, error, className, children }: FieldShellProps) {
  return (
    <div className={cn("flex min-w-0 flex-col gap-2", className)}>
      <label htmlFor={id} className="text-sm text-etiqueta">
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${id}-ayuda`} className="text-sm text-[#b3261e]" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-ayuda`} className="text-sm text-ayuda">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

const boxClass = (error?: string) =>
  cn(
    "flex min-h-12 w-full items-center gap-2.5 rounded-lg border bg-gris-100 px-4 py-2 transition-colors",
    "focus-within:border-verde focus-within:bg-white",
    error ? "border-[#b3261e]" : "border-campo-borde",
  );

const controlClass =
  "min-w-0 flex-1 bg-transparent text-sm text-gris-900 outline-none placeholder:text-marcador disabled:text-gris-500";

type TextFieldProps = {
  label: string;
  hint?: ReactNode;
  error?: string;
  className?: string;
} & Omit<InputHTMLAttributes<HTMLInputElement>, "className">;

export function TextField({ label, hint, error, className, id, ...props }: TextFieldProps) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  return (
    <FieldShell id={fieldId} label={label} hint={hint} error={error} className={className}>
      <div className={boxClass(error)}>
        <Icon name="user" className="text-ayuda" />
        <input
          id={fieldId}
          className={controlClass}
          aria-invalid={error ? true : undefined}
          aria-describedby={hint || error ? `${fieldId}-ayuda` : undefined}
          {...props}
        />
      </div>
    </FieldShell>
  );
}

type TextAreaFieldProps = {
  label: string;
  hint?: ReactNode;
  error?: string;
  className?: string;
} & Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "className">;

export function TextAreaField({ label, hint, error, className, id, rows = 2, ...props }: TextAreaFieldProps) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  return (
    <FieldShell id={fieldId} label={label} hint={hint} error={error} className={className}>
      <div className={cn(boxClass(error), "items-start py-3")}>
        <Icon name="user" className="mt-0.5 text-ayuda" />
        <textarea
          id={fieldId}
          rows={rows}
          className={cn(controlClass, "resize-y leading-normal")}
          aria-describedby={hint || error ? `${fieldId}-ayuda` : undefined}
          {...props}
        />
      </div>
    </FieldShell>
  );
}

type SelectFieldProps = {
  label: string;
  hint?: ReactNode;
  error?: string;
  className?: string;
  placeholder?: string;
  options: { value: string; label: string }[];
} & Omit<SelectHTMLAttributes<HTMLSelectElement>, "className">;

export function SelectField({ label, hint, error, className, id, options, placeholder, ...props }: SelectFieldProps) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  return (
    <FieldShell id={fieldId} label={label} hint={hint} error={error} className={className}>
      <div className={cn(boxClass(error), "relative")}>
        <Icon name="user" className="text-ayuda" />
        <select
          id={fieldId}
          className={cn(controlClass, "cursor-pointer appearance-none pr-6 invalid:text-marcador")}
          aria-describedby={hint || error ? `${fieldId}-ayuda` : undefined}
          {...props}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <Icon name="caret-down" className="pointer-events-none absolute right-4 size-3.5 text-marcador" />
      </div>
    </FieldShell>
  );
}

/** "Carga de archivos" del Figma: botón oscuro + nombre del archivo. */
export function FileField({
  label,
  buttonLabel,
  fileName,
  placeholder,
  hint,
  accept = "image/png,image/jpeg",
  multiple,
  onFiles,
  className,
}: {
  label: string;
  buttonLabel: string;
  fileName?: string;
  placeholder: string;
  hint?: string;
  accept?: string;
  multiple?: boolean;
  onFiles: (files: File[]) => void;
  className?: string;
}) {
  const id = useId();
  return (
    <div className={cn("flex min-w-0 flex-col gap-2", className)}>
      <span className="text-sm text-etiqueta" id={`${id}-etiqueta`}>
        {label}
      </span>
      <div className="flex h-12 overflow-hidden rounded-lg border border-gris-500 bg-gris-150">
        <label
          htmlFor={id}
          className="flex cursor-pointer items-center gap-2.5 bg-gris-900 px-5 text-sm font-medium text-white transition-colors hover:bg-black has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-verde"
        >
          <UploadIcon />
          {buttonLabel}
          <input
            id={id}
            type="file"
            accept={accept}
            multiple={multiple}
            aria-labelledby={`${id}-etiqueta`}
            className="sr-only"
            onChange={(event) => {
              const files = Array.from(event.target.files ?? []);
              if (files.length) onFiles(files);
              event.target.value = "";
            }}
          />
        </label>
        <span className={cn("flex min-w-0 items-center truncate px-3.5 text-sm", fileName ? "text-gris-700" : "text-gris-500")}>
          {fileName || placeholder}
        </span>
      </div>
      {hint && <p className="text-xs text-ayuda">{hint}</p>}
    </div>
  );
}

function UploadIcon() {
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 15V3m0 0L7 8m5-5 5 5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4" />
    </svg>
  );
}
