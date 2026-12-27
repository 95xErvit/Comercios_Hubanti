"use client";

import { useId, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { cn } from "@/lib/cn";
import { COLOR_TABLE, hexToHsv, hsvToHex, normalizeHex, type Hsv } from "@/lib/theme";
import type { CustomColors } from "@/lib/types";

type Role = keyof CustomColors;

const ROLES: { role: Role; label: string; hint: string }[] = [
  { role: "primary", label: "Principal", hint: "Botones, pie de página y títulos destacados" },
  { role: "secondary", label: "Secundario", hint: "Detalles y adornos" },
  { role: "background", label: "Fondo", hint: "Detrás de todo tu sitio" },
];

/**
 * Paleta personalizada: el comercio elige principal, secundario y fondo con un cuadro de color
 * (saturación y brillo), una barra de tono o escribiendo el código hex. Abajo, colores sugeridos.
 */
export function ColorPicker({ colors, onChange }: { colors: CustomColors; onChange: (patch: Partial<CustomColors>) => void }) {
  const [role, setRole] = useState<Role>("primary");
  const current = ROLES.find((item) => item.role === role) ?? ROLES[0];
  const tabsId = useId();

  return (
    <div className="animar-entrada flex flex-col gap-3 rounded-lg border border-gris-300 bg-gris-50 p-3">
      <div role="tablist" aria-label="Color que vas a cambiar" className="grid grid-cols-3 gap-1 rounded-md bg-gris-150 p-1">
        {ROLES.map((item) => {
          const active = item.role === role;
          return (
            <button
              key={item.role}
              type="button"
              role="tab"
              id={`${tabsId}-${item.role}`}
              aria-selected={active}
              aria-controls={`${tabsId}-panel`}
              onClick={() => setRole(item.role)}
              className={cn(
                "flex items-center justify-center gap-1.5 rounded px-1 py-1.5 text-[11px] transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-verde",
                active ? "bg-white font-semibold text-gris-900 shadow-sm" : "text-gris-700 hover:text-gris-900",
              )}
            >
              <span aria-hidden="true" className="size-3 shrink-0 rounded-full border border-black/15" style={{ backgroundColor: colors[item.role] }} />
              {item.label}
            </button>
          );
        })}
      </div>

      <div role="tabpanel" id={`${tabsId}-panel`} aria-labelledby={`${tabsId}-${role}`} className="flex flex-col gap-3">
        {/* La llave reinicia el tono guardado al cambiar de color. */}
        <ColorField key={role} label={current.label} value={colors[role]} onChange={(value) => onChange({ [role]: value })} />
        <p className="text-[10px] text-gris-700">{current.hint}</p>
        <div className="flex flex-col gap-1.5">
          <span className="text-[11px] text-gris-700">Sugeridos</span>
          <div className="grid grid-cols-8 gap-1.5">
            {COLOR_TABLE[role].map((choice) => {
              const active = colors[role] === choice.value;
              return (
                <button
                  key={choice.value}
                  type="button"
                  aria-pressed={active}
                  aria-label={`${current.label}: ${choice.name}`}
                  title={choice.name}
                  onClick={() => onChange({ [role]: choice.value })}
                  className={cn(
                    "aspect-square rounded-md border transition-transform duration-200 hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-verde",
                    active ? "border-gris-900 ring-2 ring-verde ring-offset-1" : "border-black/10",
                  )}
                  style={{ backgroundColor: choice.value }}
                />
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

const clamp = (value: number) => Math.min(1, Math.max(0, value));

/** Cuadro de saturación y brillo, barra de tono y campo hex de un solo color. */
function ColorField({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  // El tono se guarda aparte: en grises (saturación 0) el hex no lo conserva y la barra saltaría.
  const [hsv, setHsv] = useState<Hsv>(() => hexToHsv(value));
  const [draft, setDraft] = useState(value.slice(1));
  const [invalid, setInvalid] = useState(false);
  const [seen, setSeen] = useState(value);
  const areaRef = useRef<HTMLDivElement>(null);
  const hexId = useId();

  // Si el color cambia desde fuera (un sugerido), el cuadro y el campo lo siguen.
  if (value !== seen) {
    setSeen(value);
    if (hsvToHex(hsv) !== value) {
      setHsv(hexToHsv(value));
      setDraft(value.slice(1));
      setInvalid(false);
    }
  }

  const apply = (next: Hsv) => {
    const hex = hsvToHex(next);
    setHsv(next);
    setDraft(hex.slice(1));
    setInvalid(false);
    onChange(hex);
  };

  const pick = (event: PointerEvent<HTMLDivElement>) => {
    const box = areaRef.current?.getBoundingClientRect();
    if (!box) return;
    apply({ h: hsv.h, s: clamp((event.clientX - box.left) / box.width), v: clamp(1 - (event.clientY - box.top) / box.height) });
  };

  const onAreaKey = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = event.shiftKey ? 0.1 : 0.02;
    const moves: Record<string, Partial<Hsv>> = {
      ArrowLeft: { s: clamp(hsv.s - step) },
      ArrowRight: { s: clamp(hsv.s + step) },
      ArrowUp: { v: clamp(hsv.v + step) },
      ArrowDown: { v: clamp(hsv.v - step) },
    };
    const move = moves[event.key];
    if (!move) return;
    event.preventDefault();
    apply({ ...hsv, ...move });
  };

  const commitHex = (text: string) => {
    const hex = normalizeHex(text);
    if (!hex) {
      setInvalid(true);
      return;
    }
    setInvalid(false);
    setDraft(hex.slice(1));
    setHsv(hexToHsv(hex));
    onChange(hex);
  };

  const hueColor = hsvToHex({ h: hsv.h, s: 1, v: 1 });

  return (
    <div className="flex flex-col gap-2.5">
      <div
        ref={areaRef}
        role="slider"
        tabIndex={0}
        aria-label={`${label}: saturación y brillo`}
        aria-valuetext={`Saturación ${Math.round(hsv.s * 100)} %, brillo ${Math.round(hsv.v * 100)} %`}
        aria-valuenow={Math.round(hsv.s * 100)}
        aria-valuemin={0}
        aria-valuemax={100}
        onKeyDown={onAreaKey}
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          pick(event);
        }}
        onPointerMove={(event) => {
          if (event.currentTarget.hasPointerCapture(event.pointerId)) pick(event);
        }}
        className="relative aspect-[5/3] w-full cursor-crosshair touch-none rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-verde"
        style={{
          backgroundColor: hueColor,
          backgroundImage: "linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, transparent)",
        }}
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_0_0_1px_rgb(0_0_0/0.35),0_2px_6px_rgb(0_0_0/0.3)]"
          style={{ left: `${hsv.s * 100}%`, top: `${(1 - hsv.v) * 100}%`, backgroundColor: value }}
        />
      </div>

      <input
        type="range"
        min={0}
        max={359}
        value={Math.round(hsv.h)}
        aria-label={`${label}: tono`}
        onChange={(event) => apply({ ...hsv, h: Number(event.target.value) })}
        className="deslizador-tono"
      />

      <div className="flex items-center gap-2">
        <span aria-hidden="true" className="size-9 shrink-0 rounded-md border border-black/10" style={{ backgroundColor: value }} />
        <label htmlFor={hexId} className="sr-only">
          Código del color {label.toLowerCase()} (hex)
        </label>
        <div
          className={cn(
            "flex h-9 min-w-0 flex-1 items-center rounded-md border bg-white px-2.5 font-mono text-[13px] text-gris-900 transition-colors focus-within:border-verde",
            invalid ? "border-peligro" : "border-gris-300",
          )}
        >
          <span aria-hidden="true" className="text-gris-500">
            #
          </span>
          <input
            id={hexId}
            value={draft}
            maxLength={7}
            spellCheck={false}
            autoComplete="off"
            aria-invalid={invalid || undefined}
            aria-describedby={invalid ? `${hexId}-error` : undefined}
            onChange={(event) => {
              const text = event.target.value.replace(/^#/, "");
              setDraft(text);
              // Con 6 cifras válidas el color se aplica mientras escribe.
              if (/^[0-9a-f]{6}$/i.test(text)) commitHex(text);
            }}
            onBlur={() => commitHex(draft)}
            onKeyDown={(event) => {
              if (event.key === "Enter") commitHex(draft);
            }}
            className="min-w-0 flex-1 bg-transparent pl-0.5 uppercase outline-none"
          />
        </div>
      </div>
      {invalid && (
        <p id={`${hexId}-error`} className="-mt-1 text-[10px] text-peligro">
          Usa un código como #A0482E o #FFF.
        </p>
      )}
    </div>
  );
}
