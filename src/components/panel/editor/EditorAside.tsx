"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { CardLabel, PanelCard } from "@/components/panel/PanelUi";
import { usePanel } from "@/components/panel/PanelProvider";
import { Pill, pillClass } from "@/components/ui/Pill";
import { TEMPLATES } from "@/lib/catalog";
import { cn } from "@/lib/cn";
import { prePublishChecklist } from "@/lib/site";
import { BUTTON_SHAPES, FONTS, getPalette, PALETTES, paletteSwatches, TEXT_SIZES } from "@/lib/theme";
import type { SiteType } from "@/lib/types";

/** Columna derecha del editor: plantilla, tipo de sitio, estilo y lista antes de publicar. */
export function EditorAside() {
  return (
    <aside aria-label="Ajustes de tu página" className="flex flex-col gap-4">
      <TemplateCard />
      <SiteTypeCard />
      <StyleCard />
      <ChecklistCard />
    </aside>
  );
}

const selectable = (selected: boolean) =>
  cn(
    "transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-verde",
    selected ? "border-2 border-verde bg-verde-claro" : "border border-gris-300 bg-white hover:border-gris-500",
  );

function AsideCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <PanelCard title={title} className="gap-3 p-5">
      {children}
    </PanelCard>
  );
}

function TemplateCard() {
  const { site, dispatch, showToast } = usePanel();
  return (
    <AsideCard title="Tu plantilla">
      <p className="text-[13px] leading-snug text-gris-700">Toca una para probarla. Tus fotos, textos y productos se mantienen.</p>
      <div role="group" aria-label="Plantillas" className="flex gap-4">
        {TEMPLATES.map((template) => {
          const active = site.template === template.id;
          return (
            <button
              key={template.id}
              type="button"
              aria-pressed={active}
              onClick={() => {
                dispatch({ type: "plantilla", template: template.id });
                showToast(`Plantilla ${template.shortName} aplicada`);
              }}
              className="group flex flex-col items-center gap-1 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-verde"
            >
              <span
                aria-hidden="true"
                className={cn(
                  "grid size-[68px] place-items-center rounded-full border-2 p-[3px] transition-colors",
                  active ? "border-verde" : "border-gris-300 group-hover:border-gris-500",
                )}
              >
                <span className={cn("size-full rounded-full", active ? "bg-gris-500" : "bg-gris-300")} />
              </span>
              <span className={cn("text-[11px]", active ? "text-gris-900" : "text-gris-700")}>{template.shortName}</span>
            </button>
          );
        })}
      </div>
      <Link href="/admin/plantillas" className={pillClass("blanca", "self-start text-[13px]")}>
        Ver todas las plantillas
      </Link>
    </AsideCard>
  );
}

function SiteTypeCard() {
  const { site, dispatch } = usePanel();
  const options: { id: SiteType; name: string }[] = [
    { id: "landing", name: "Landing" },
    { id: "web", name: "Web completa" },
  ];
  return (
    <AsideCard title="Tipo de sitio">
      <div role="group" aria-label="Tipo de sitio" className="flex gap-2">
        {options.map((option) => (
          <Pill
            key={option.id}
            variant={site.siteType === option.id ? "oscura" : "blanca"}
            aria-pressed={site.siteType === option.id}
            className="text-[13px]"
            onClick={() => dispatch({ type: "tipo-sitio", siteType: option.id })}
          >
            {option.name}
          </Pill>
        ))}
      </div>
      <p className="text-[11px] leading-snug text-gris-700">
        {site.siteType === "web"
          ? "Web completa te deja tener varias páginas (pestañas). Si vuelves a landing, las pestañas se unen en una sola página."
          : "Landing muestra todo en una sola página. Con web completa puedes separar el contenido en pestañas."}
      </p>
    </AsideCard>
  );
}

function StyleCard() {
  const { site, dispatch } = usePanel();
  const { style } = site;
  const colors = getPalette(style.paletteId).colors;
  const roles = [
    { name: "Principal", color: colors.primary },
    { name: "Secundario", color: colors.secondary },
    { name: "Fondo", color: colors.background },
  ];

  return (
    <AsideCard title="Estilo de tu página">
      <CardLabel>Paleta de color</CardLabel>
      <div role="group" aria-label="Paleta de color" className="flex flex-col gap-2">
        {PALETTES.map((palette) => {
          const active = style.paletteId === palette.id;
          return (
            <button
              key={palette.id}
              type="button"
              aria-pressed={active}
              onClick={() => dispatch({ type: "estilo", patch: { paletteId: palette.id } })}
              className={cn("flex h-10 items-center gap-3 rounded-md px-3", selectable(active))}
            >
              <span aria-hidden="true" className="flex gap-1">
                {paletteSwatches(palette.id).map((color) => (
                  <span key={color} className="size-[18px] rounded-full border border-black/10" style={{ backgroundColor: color }} />
                ))}
              </span>
              <span className={cn("text-[13px]", active ? "font-semibold text-verde" : "text-gris-900")}>{palette.name}</span>
            </button>
          );
        })}
      </div>
      <ul aria-label="Colores de la paleta elegida" className="flex gap-1">
        {roles.map((role) => (
          <li key={role.name} className="flex items-center gap-1 rounded-full border border-gris-300 bg-white py-1 pr-2 pl-1 text-[11px] text-gris-900">
            <span aria-hidden="true" className="size-3.5 rounded-full border border-black/10" style={{ backgroundColor: role.color }} />
            {role.name}
          </li>
        ))}
      </ul>

      <CardLabel>Tipografía</CardLabel>
      <div role="group" aria-label="Tipografía" className="grid grid-cols-3 gap-2">
        {FONTS.map((font) => {
          const active = style.fontId === font.id;
          return (
            <button
              key={font.id}
              type="button"
              aria-pressed={active}
              onClick={() => dispatch({ type: "estilo", patch: { fontId: font.id } })}
              className={cn("flex flex-col items-center gap-0.5 rounded-md py-2.5", selectable(active))}
            >
              <span aria-hidden="true" className="text-[26px] leading-none text-gris-900" style={{ fontFamily: font.heading }}>
                Aa
              </span>
              <span className={cn("text-[11px]", active ? "text-verde" : "text-gris-700")}>{font.name}</span>
            </button>
          );
        })}
      </div>

      <div role="group" aria-labelledby="tamano-texto" className="flex items-center gap-2">
        <span id="tamano-texto" className="mr-1 text-[11px] text-gris-700">
          Tamaño del texto
        </span>
        {TEXT_SIZES.map((size, index) => {
          const active = style.textSize === size.id;
          return (
            <button
              key={size.id}
              type="button"
              aria-pressed={active}
              aria-label={size.name}
              onClick={() => dispatch({ type: "estilo", patch: { textSize: size.id } })}
              className={cn("grid size-7 place-items-center rounded-md font-semibold text-gris-900", selectable(active))}
              style={{ fontSize: 10 + index * 2 }}
            >
              A
            </button>
          );
        })}
      </div>

      <CardLabel>Forma de los botones</CardLabel>
      <div role="group" aria-label="Forma de los botones" className="grid grid-cols-3 gap-2">
        {BUTTON_SHAPES.map((shape) => {
          const active = style.buttonShape === shape.id;
          return (
            <button
              key={shape.id}
              type="button"
              aria-pressed={active}
              onClick={() => dispatch({ type: "estilo", patch: { buttonShape: shape.id } })}
              className={cn("flex flex-col items-center gap-1.5 rounded-md py-2.5", selectable(active))}
            >
              <span aria-hidden="true" className="bg-gris-700 px-2.5 py-1 text-[10px] text-white" style={{ borderRadius: shape.radius }}>
                Comprar
              </span>
              <span className={cn("text-[11px]", active ? "text-verde" : "text-gris-700")}>{shape.name}</span>
            </button>
          );
        })}
      </div>
      <p className="text-[11px] text-gris-700">Los cambios se ven al instante en tu página.</p>
    </AsideCard>
  );
}

function ChecklistCard() {
  const { site } = usePanel();
  return (
    <AsideCard title="Antes de publicar">
      <ul className="flex flex-col gap-1.5">
        {prePublishChecklist(site).map((item) => (
          <li key={item.id} className={cn("flex items-center gap-2 text-[13px]", item.done ? "text-gris-700" : "text-gris-900")}>
            {item.done ? (
              <span aria-hidden="true" className="w-3 text-center text-[11px]">
                ✓
              </span>
            ) : (
              <span aria-hidden="true" className="mx-px size-2.5 rounded-full border border-gris-900" />
            )}
            {item.label}
            <span className="sr-only">{item.done ? "(listo)" : "(pendiente)"}</span>
          </li>
        ))}
      </ul>
    </AsideCard>
  );
}
