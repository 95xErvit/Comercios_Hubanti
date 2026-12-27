"use client";

import { useId, type ReactNode } from "react";
import { cn } from "@/lib/cn";

/* ---------- Interruptor (toggle) ---------- */

/**
 * Solo el interruptor responde al clic: el texto lo nombra (aria-labelledby) pero no lo activa,
 * así un clic en el espacio de alrededor no cambia la opción por accidente.
 */
export function Toggle({
  label,
  checked,
  onChange,
  className,
  disabled,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  className?: string;
  disabled?: boolean;
}) {
  const id = useId();
  return (
    <span className={cn("inline-flex items-center gap-2 self-start text-xs text-gris-900", className)}>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-labelledby={id}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cn(
          "relative h-[18px] w-8 shrink-0 cursor-pointer rounded-full transition-colors duration-200",
          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-verde disabled:cursor-not-allowed disabled:opacity-50",
          "after:absolute after:top-0.5 after:left-0.5 after:size-3.5 after:rounded-full after:bg-white after:shadow-sm after:transition-transform after:duration-300 after:ease-[cubic-bezier(0.34,1.4,0.5,1)]",
          checked ? "bg-menta-fuerte after:translate-x-3.5" : "bg-borde-boton hover:bg-gris-500",
        )}
      />
      <span id={id}>{label}</span>
    </span>
  );
}

/* ---------- Tarjeta de opción (radio) ---------- */

export interface OptionItem<T extends string> {
  value: T;
  title: ReactNode;
  description?: ReactNode;
  extra?: ReactNode;
}

/**
 * Tarjetas de selección única del Figma: la elegida va en verde claro con borde verde de 2 px
 * y punto relleno (●); las otras en blanco con borde gris y círculo vacío (○).
 */
export function OptionCards<T extends string>({
  legend,
  options,
  value,
  onChange,
  columns = 2,
  className,
}: {
  legend: string;
  options: OptionItem<T>[];
  value: T;
  onChange: (value: T) => void;
  columns?: 2 | 3;
  className?: string;
}) {
  const name = useId();
  return (
    <fieldset className={className}>
      <legend className="sr-only">{legend}</legend>
      <div className={cn("grid gap-4", columns === 3 ? "md:grid-cols-3" : "md:grid-cols-2")}>
        {options.map((option) => {
          const selected = option.value === value;
          return (
            <label
              key={option.value}
              className={cn(
                "flex cursor-pointer flex-col gap-1.5 rounded-lg px-4 py-4 transition-colors",
                "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-verde",
                selected ? "border-2 border-verde bg-verde-claro" : "border border-gris-300 bg-white hover:border-gris-500",
              )}
            >
              <input
                type="radio"
                name={name}
                value={option.value}
                checked={selected}
                onChange={() => onChange(option.value)}
                className="sr-only"
              />
              <span className="flex items-center gap-1.5 text-base font-semibold text-gris-900">
                <span
                  aria-hidden="true"
                  className={cn("size-2.5 shrink-0 rounded-full", selected ? "bg-verde" : "border border-gris-900")}
                />
                {option.title}
              </span>
              {option.extra}
              {option.description && <span className="text-sm text-gris-700">{option.description}</span>}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

/* ---------- Chips de selección múltiple (prácticas) ---------- */

export function ChipCheckbox({
  label,
  checked,
  onChange,
  addMode = false,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  /** En el editor las no elegidas se muestran como "+ práctica". */
  addMode?: boolean;
}) {
  return (
    <label
      className={cn(
        "inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-2 text-sm transition-colors",
        "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-verde",
        checked
          ? "border border-verde bg-verde-claro text-verde"
          : "border border-gris-300 bg-white text-gris-700 hover:border-gris-500",
      )}
    >
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} className="sr-only" />
      <span aria-hidden="true">{checked ? "✓" : addMode ? "+" : ""}</span>
      {label}
    </label>
  );
}
