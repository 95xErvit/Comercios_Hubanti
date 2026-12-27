"use client";

import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/cn";
import { Icon, type IconName } from "./Icon";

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
  /** La etiqueta queda solo para lectores de pantalla. */
  hideLabel?: boolean;
  children: ReactNode;
}

function FieldShell({ id, label, hint, error, className, hideLabel, children }: FieldShellProps) {
  return (
    <div className={cn("flex min-w-0 flex-col gap-2", className)}>
      <label htmlFor={id} className={hideLabel ? "sr-only" : "text-sm text-etiqueta"}>
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${id}-ayuda`} className="text-sm text-peligro" role="alert">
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
    error ? "border-peligro" : "border-campo-borde",
  );

const controlClass =
  "min-w-0 flex-1 bg-transparent text-sm text-gris-900 outline-none placeholder:text-marcador disabled:text-gris-500";

type TextFieldProps = {
  label: string;
  hint?: ReactNode;
  error?: string;
  className?: string;
  hideLabel?: boolean;
  icon?: IconName;
} & Omit<InputHTMLAttributes<HTMLInputElement>, "className">;

export function TextField({ label, hint, error, className, id, hideLabel, icon = "user", ...props }: TextFieldProps) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  return (
    <FieldShell id={fieldId} label={label} hint={hint} error={error} className={className} hideLabel={hideLabel}>
      <div className={boxClass(error)}>
        <Icon name={icon} className="text-ayuda" />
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

type SelectOption = { value: string; label: string; icon?: IconName };

type SelectFieldProps = {
  label: string;
  hint?: ReactNode;
  error?: string;
  className?: string;
  placeholder?: string;
  options: SelectOption[];
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  disabled?: boolean;
  id?: string;
  name?: string;
  /** Muestra un buscador arriba de las opciones. Por defecto, con más de 12 opciones. */
  searchable?: boolean;
  /** Ocultar la etiqueta visible (sigue disponible para lectores de pantalla). */
  hideLabel?: boolean;
};

/** Sin tildes ni mayúsculas, para buscar "bogota" y encontrar "Bogotá". */
const plain = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();

type ListPosition = { top?: number; bottom?: number; left: number; width: number; maxHeight: number };

/**
 * Lista desplegable propia (combobox + listbox): misma caja que los campos del Figma,
 * opciones amplias con check en la elegida y apertura animada.
 * La lista se abre como "popover" en la capa superior del navegador: no la recorta ningún
 * contenedor ni la tapan los botones de abajo, y se abre hacia arriba si no cabe.
 * Teclado: flechas, Inicio/Fin, Enter o Espacio para elegir, Escape para cerrar y letra inicial para saltar.
 */
export function SelectField({
  label,
  hint,
  error,
  className,
  id,
  options,
  placeholder,
  value,
  onChange,
  required,
  disabled,
  name,
  searchable,
  hideLabel,
}: SelectFieldProps) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  const listId = `${fieldId}-lista`;
  const withSearch = searchable ?? options.length > 12;
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [query, setQuery] = useState("");
  const [position, setPosition] = useState<ListPosition | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const visible = query.trim() ? options.filter((option) => plain(option.label).includes(plain(query.trim()))) : options;
  const selected = options.find((option) => option.value === value);

  // Ubica la lista junto al campo; si abajo no cabe, la abre hacia arriba.
  const place = useCallback(() => {
    const button = buttonRef.current;
    if (!button) return;
    const rect = button.getBoundingClientRect();
    const margin = 12;
    const below = window.innerHeight - rect.bottom - margin;
    const above = rect.top - margin;
    const up = below < 220 && above > below;
    const maxHeight = Math.max(160, Math.min(340, (up ? above : below) - 6));
    setPosition(
      up
        ? { bottom: window.innerHeight - rect.top + 6, left: rect.left, width: rect.width, maxHeight }
        : { top: rect.bottom + 6, left: rect.left, width: rect.width, maxHeight },
    );
  }, []);

  useLayoutEffect(() => {
    const popover = popoverRef.current;
    if (!open || !popover) return;
    place();
    if (typeof popover.showPopover === "function" && !popover.matches(":popover-open")) popover.showPopover();
    if (withSearch) searchRef.current?.focus({ preventScroll: true });
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, { capture: true, passive: true });
    return () => {
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, { capture: true });
      if (typeof popover.hidePopover === "function" && popover.matches(":popover-open")) popover.hidePopover();
    };
  }, [open, place, withSearch]);

  // Cierra al hacer clic fuera.
  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      const target = event.target as Node;
      if (!buttonRef.current?.contains(target) && !popoverRef.current?.contains(target)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    return () => document.removeEventListener("pointerdown", onPointer);
  }, [open]);

  // Mantiene visible la opción activa al moverse con el teclado.
  useEffect(() => {
    if (!open) return;
    listRef.current?.querySelector(`[data-index="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [open, active]);

  const openList = () => {
    if (disabled) return;
    const index = options.findIndex((option) => option.value === value);
    setQuery("");
    setActive(index >= 0 ? index : 0);
    setOpen(true);
  };

  const close = (focusButton = true) => {
    setOpen(false);
    if (focusButton) buttonRef.current?.focus({ preventScroll: true });
  };

  const choose = (option: SelectOption | undefined) => {
    if (option) onChange(option.value);
    close();
  };

  /** Teclas compartidas por el botón y el buscador. */
  const onKeyDown = (event: React.KeyboardEvent<HTMLElement>, fromSearch: boolean) => {
    const last = visible.length - 1;
    switch (event.key) {
      case "ArrowDown":
      case "ArrowUp": {
        event.preventDefault();
        if (!open) return openList();
        const step = event.key === "ArrowDown" ? 1 : -1;
        setActive((current) => Math.min(last, Math.max(0, current + step)));
        return;
      }
      case "Home":
      case "End":
        if (!open || fromSearch) return;
        event.preventDefault();
        setActive(event.key === "Home" ? 0 : last);
        return;
      case "Enter":
        event.preventDefault();
        if (open) choose(visible[active]);
        else openList();
        return;
      case " ":
        if (fromSearch) return;
        event.preventDefault();
        if (open) choose(visible[active]);
        else openList();
        return;
      case "Escape":
        if (open) {
          event.preventDefault();
          close();
        }
        return;
      case "Tab":
        if (open) close(fromSearch);
        return;
      default:
        if (!fromSearch && event.key.length === 1 && !event.metaKey && !event.ctrlKey) {
          if (withSearch) {
            // Empieza a buscar con la primera letra.
            event.preventDefault();
            openList();
            setQuery(event.key);
            setActive(0);
            return;
          }
          const letter = plain(event.key);
          const current = open ? active : options.findIndex((option) => option.value === value);
          const ordered = [...options.slice(current + 1), ...options.slice(0, current + 1)];
          const match = ordered.find((option) => plain(option.label).startsWith(letter));
          if (!match) return;
          if (open) setActive(options.indexOf(match));
          else onChange(match.value);
        }
    }
  };

  const activeId = open && visible[active] ? `${listId}-${active}` : undefined;

  return (
    <div className={cn("flex min-w-0 flex-col gap-2", className)}>
      <label htmlFor={fieldId} className={cn("text-sm text-etiqueta", hideLabel && "sr-only")}>
        {label}
      </label>
      <button
        ref={buttonRef}
        id={fieldId}
        type="button"
        role="combobox"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={withSearch ? undefined : activeId}
        aria-invalid={error ? true : undefined}
        aria-required={required || undefined}
        aria-describedby={hint || error ? `${fieldId}-ayuda` : undefined}
        onClick={() => (open ? close() : openList())}
        onKeyDown={(event) => onKeyDown(event, false)}
        className={cn(
          boxClass(error),
          "cursor-pointer text-left outline-none hover:border-gris-300 focus-visible:border-verde focus-visible:bg-white",
          "disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:border-campo-borde",
          open && "border-verde bg-white shadow-[0_0_0_3px_rgb(2_59_63/0.08)]",
        )}
      >
        <Icon name={selected?.icon ?? "user"} className="text-ayuda" />
        <span className={cn("min-w-0 flex-1 truncate text-sm", selected ? "text-gris-900" : "text-marcador")}>
          {selected?.label ?? placeholder ?? "Selecciona una opción"}
        </span>
        <Icon
          name="caret-down"
          className={cn("size-3.5 shrink-0 text-marcador transition-transform duration-200", open && "rotate-180 text-verde")}
        />
      </button>
      {name && <input type="hidden" name={name} value={value} />}
      {error ? (
        <p id={`${fieldId}-ayuda`} className="text-sm text-peligro" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p id={`${fieldId}-ayuda`} className="text-sm text-ayuda">
          {hint}
        </p>
      ) : null}

      <div
        ref={popoverRef}
        popover="manual"
        data-open={open}
        data-arriba={position?.bottom !== undefined}
        style={
          position
            ? { top: position.top ?? "auto", bottom: position.bottom ?? "auto", left: position.left, width: position.width }
            : undefined
        }
        className="lista-desplegable fixed m-0 hidden flex-col overflow-hidden [&:popover-open]:flex rounded-xl border border-gris-150 bg-white p-0 text-gris-900 shadow-[0_12px_32px_-8px_rgb(43_44_43/0.25)]"
      >
        {withSearch && (
          <div className="border-b border-gris-150 p-1.5">
            <div className="flex items-center gap-2 rounded-lg bg-gris-100 px-3">
              <SearchGlyph />
              <input
                ref={searchRef}
                type="search"
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setActive(0);
                }}
                onKeyDown={(event) => onKeyDown(event, true)}
                placeholder="Buscar…"
                aria-label={`Buscar ${label.toLowerCase()}`}
                aria-controls={listId}
                aria-activedescendant={activeId}
                autoComplete="off"
                className="h-10 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-marcador"
              />
            </div>
          </div>
        )}
        <ul
          ref={listRef}
          id={listId}
          role="listbox"
          aria-label={label}
          tabIndex={-1}
          style={{ maxHeight: position ? position.maxHeight - (withSearch ? 54 : 0) : 256 }}
          className="overflow-y-auto overscroll-contain p-1.5"
        >
          {visible.map((option, index) => {
            const isSelected = option.value === value;
            return (
              <li
                key={option.value}
                id={`${listId}-${index}`}
                data-index={index}
                role="option"
                aria-selected={isSelected}
                onPointerEnter={() => setActive(index)}
                onPointerDown={(event) => event.preventDefault()}
                onClick={() => choose(option)}
                className={cn(
                  "flex cursor-pointer items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm transition-colors duration-150",
                  index === active ? "bg-verde-claro text-verde" : "text-gris-900",
                  isSelected && "font-semibold",
                )}
              >
                {option.icon && <Icon name={option.icon} className="size-4 shrink-0" />}
                <span className="min-w-0 flex-1">{option.label}</span>
                <Icon name="check" className={cn("size-4 shrink-0 text-verde transition-opacity", isSelected ? "opacity-100" : "opacity-0")} />
              </li>
            );
          })}
          {visible.length === 0 && (
            <li className="px-3.5 py-3 text-sm text-gris-700">{query.trim() ? `Sin resultados para “${query.trim()}”.` : "No hay opciones."}</li>
          )}
        </ul>
      </div>
    </div>
  );
}

function SearchGlyph() {
  return (
    <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="shrink-0 text-marcador">
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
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
