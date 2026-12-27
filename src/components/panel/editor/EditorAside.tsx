"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { CardLabel, PanelCard } from "@/components/panel/PanelUi";
import { usePanel } from "@/components/panel/PanelProvider";
import { Icon } from "@/components/ui/Icon";
import { Toggle } from "@/components/ui/Choices";
import { Pill, pillClass } from "@/components/ui/Pill";
import { Tag } from "@/components/ui/Tag";
import { getPlan, PLANS, TEMPLATES } from "@/lib/catalog";
import { cn } from "@/lib/cn";
import { prePublishChecklist } from "@/lib/site";
import {
  BUTTON_SHAPES,
  COLOR_TABLE,
  customPalette,
  DEFAULT_CUSTOM_COLORS,
  FONTS,
  FOOTERS,
  getFooter,
  PALETTES,
  paletteColors,
  paletteSwatches,
  TEXT_SIZES,
  type PaletteColors,
} from "@/lib/theme";
import type { CustomColors, FooterId } from "@/lib/types";

/** Columna derecha del editor: disposición, estilo, pie, pagos y envíos (tienda) y lista antes de publicar. */
export function EditorAside({ onEditFooter }: { onEditFooter: () => void }) {
  const { site } = usePanel();
  return (
    <aside aria-label="Ajustes de tu sitio" className="flex flex-col gap-4">
      <TemplateCard />
      {site.siteType === "tienda" && <CommerceCard />}
      <StyleCard />
      <FooterCard onEdit={onEditFooter} />
      <ChecklistCard />
    </aside>
  );
}

const selectable = (selected: boolean) =>
  cn(
    "animar-seleccion transition-[background-color,border-color,transform] duration-200 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-verde",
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
    <AsideCard title="Disposición de tu sitio">
      <p className="text-[13px] leading-snug text-gris-700">
        Define cómo se acomodan tu portada, tus productos y tus secciones. Toca una para probarla. Tus fotos, textos y
        productos se mantienen.
      </p>
      <div role="group" aria-label="Disposiciones" className="flex gap-4">
        {TEMPLATES.map((template) => {
          const active = site.template === template.id;
          return (
            <button
              key={template.id}
              type="button"
              aria-pressed={active}
              onClick={() => {
                dispatch({ type: "plantilla", template: template.id });
                showToast(`Disposición ${template.shortName} aplicada`);
              }}
              className="group animar-seleccion flex flex-col items-center gap-1 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-verde"
            >
              <span
                aria-hidden="true"
                className={cn(
                  "grid size-[68px] place-items-center rounded-full border-2 p-[3px] transition-colors",
                  active ? "border-verde" : "border-gris-300 group-hover:border-gris-500",
                )}
              >
                <span className={cn("size-full rounded-full transition-[background-color,transform] duration-300", active ? "scale-100 bg-gris-500" : "scale-90 bg-gris-300 group-hover:scale-95")} />
              </span>
              <span className={cn("text-[11px]", active ? "text-gris-900" : "text-gris-700")}>{template.shortName}</span>
            </button>
          );
        })}
      </div>
      <Link href="/admin/disposiciones" className={pillClass("blanca", "self-start text-[13px]")}>
        <Icon name="squares-four" className="size-4" />
        Ver todas las disposiciones
      </Link>
    </AsideCard>
  );
}

/** Tienda (plan Florece): pasarela de pagos y envíos con un aliado logístico. Simulado en el front. */
function CommerceCard() {
  const { site, dispatch, showToast } = usePanel();
  const { commerce } = site;
  return (
    <AsideCard title="Pagos y envíos">
      <Toggle
        label="Recibir pagos en línea"
        checked={commerce.onlinePayments}
        onChange={(onlinePayments) => {
          dispatch({ type: "comercio", patch: { onlinePayments } });
          showToast(onlinePayments ? "Tus clientes ya pueden pagar en línea" : "Los pedidos vuelven a llegar por WhatsApp");
        }}
      />
      <p className="-mt-1 text-[11px] leading-snug text-gris-700">
        Tarjeta, PSE y billeteras digitales con la pasarela de Hubanti. Si lo apagas, el carrito envía el pedido por WhatsApp.
      </p>
      <div className="flex flex-col gap-2 rounded-lg border border-gris-300 p-3">
        <p className="flex items-center gap-2 text-[13px] font-semibold text-gris-900">
          <Icon name="truck" className="size-4" />
          Envíos con Melonn
          {commerce.melonn && <Tag>Conectado</Tag>}
        </p>
        <p className="text-[11px] leading-snug text-gris-700">
          Melonn recoge, empaca y entrega tus pedidos: no tienes que contratar transportadoras. Costos por confirmar.
        </p>
        <Pill
          className="self-start text-[13px]"
          onClick={() => {
            dispatch({ type: "comercio", patch: { melonn: !commerce.melonn } });
            showToast(commerce.melonn ? "Melonn desconectado" : "Melonn conectado (simulado)");
          }}
        >
          <Icon name={commerce.melonn ? "x" : "plus"} className="size-4" />
          {commerce.melonn ? "Desconectar" : "Conectar Melonn"}
        </Pill>
      </div>
    </AsideCard>
  );
}

function Swatches({ colors }: { colors: string[] }) {
  return (
    <span aria-hidden="true" className="flex shrink-0 -space-x-1">
      {colors.map((color, index) => (
        <span key={`${color}-${index}`} className="size-[15px] rounded-full border border-white ring-1 ring-black/10" style={{ backgroundColor: color }} />
      ))}
    </span>
  );
}

/** Tabla de colores de la paleta personalizada: principal, secundario y fondo. */
function ColorTable({ colors, onChange }: { colors: CustomColors; onChange: (patch: Partial<CustomColors>) => void }) {
  const rows: { role: keyof CustomColors; label: string; hint: string }[] = [
    { role: "primary", label: "Principal", hint: "Botones, pie de página y títulos destacados" },
    { role: "secondary", label: "Secundario", hint: "Detalles y adornos" },
    { role: "background", label: "Fondo", hint: "Detrás de todo tu sitio" },
  ];
  return (
    <div className="animar-entrada flex flex-col gap-3 rounded-lg border border-gris-300 bg-gris-50 p-3">
      {rows.map((row) => {
        const current = COLOR_TABLE[row.role].find((choice) => choice.value === colors[row.role]);
        return (
          <fieldset key={row.role} className="flex flex-col gap-1.5">
            <legend className="mb-1.5 flex w-full items-baseline justify-between text-[12px] font-semibold text-gris-900">
              {row.label}
              <span className="font-normal text-gris-700">{current?.name}</span>
            </legend>
            <div className={cn("grid gap-1.5", row.role === "background" ? "grid-cols-8" : "grid-cols-6")}>
              {COLOR_TABLE[row.role].map((choice) => {
                const active = colors[row.role] === choice.value;
                return (
                  <button
                    key={choice.value}
                    type="button"
                    aria-pressed={active}
                    aria-label={`${row.label}: ${choice.name}`}
                    title={choice.name}
                    onClick={() => onChange({ [row.role]: choice.value })}
                    className={cn(
                      "aspect-square rounded-md border transition-transform duration-200 hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-verde",
                      active ? "border-gris-900 ring-2 ring-verde ring-offset-1" : "border-black/10",
                    )}
                    style={{ backgroundColor: choice.value }}
                  />
                );
              })}
            </div>
            <p className="text-[10px] text-gris-700">{row.hint}</p>
          </fieldset>
        );
      })}
    </div>
  );
}

function StyleCard() {
  const { site, dispatch } = usePanel();
  const { style } = site;
  const plan = getPlan(site.plan);
  const colors = paletteColors(style);
  const palettes = PALETTES.slice(0, plan.palettes);
  const fonts = FONTS.slice(0, plan.fonts);
  const custom = style.paletteId === "personalizada";
  const [tableOpen, setTableOpen] = useState(custom);
  const roles = [
    { name: "Principal", color: colors.primary },
    { name: "Secundario", color: colors.secondary },
    { name: "Fondo", color: colors.background },
  ];
  const upsell = PLANS.find((option) => option.palettes > plan.palettes || option.fonts > plan.fonts || (option.customPalette && !plan.customPalette));

  const chooseCustom = (patch: Partial<CustomColors>) => dispatch({ type: "colores", patch });

  return (
    <AsideCard title="Estilo de tu página">
      <CardLabel>
        Paleta de color <span className="font-normal text-gris-500">· {palettes.length + (plan.customPalette ? 1 : 0)}</span>
      </CardLabel>
      <div role="group" aria-label="Paleta de color" className="grid grid-cols-2 gap-1.5">
        {palettes.map((palette) => {
          const active = style.paletteId === palette.id;
          return (
            <button
              key={palette.id}
              type="button"
              aria-pressed={active}
              onClick={() => dispatch({ type: "estilo", patch: { paletteId: palette.id } })}
              className={cn("flex h-9 min-w-0 items-center gap-2 rounded-md px-2", selectable(active))}
            >
              <Swatches colors={paletteSwatches(palette.colors)} />
              <span className={cn("truncate text-[12px]", active ? "font-semibold text-verde" : "text-gris-900")}>{palette.name}</span>
            </button>
          );
        })}
        {plan.customPalette && (
          <button
            type="button"
            aria-pressed={custom}
            aria-expanded={tableOpen}
            onClick={() => {
              if (!custom) chooseCustom({});
              setTableOpen(custom ? !tableOpen : true);
            }}
            className={cn("col-span-2 flex h-9 items-center gap-2 rounded-md px-2", selectable(custom))}
          >
            <Swatches colors={paletteSwatches(customPalette(style.customColors ?? DEFAULT_CUSTOM_COLORS))} />
            <span className={cn("text-[12px]", custom ? "font-semibold text-verde" : "text-gris-900")}>Personalizada</span>
            <Icon name="caret-down" className={cn("ml-auto size-3.5 text-gris-700 transition-transform duration-300", tableOpen && custom && "rotate-180")} />
          </button>
        )}
      </div>
      {custom && tableOpen && <ColorTable colors={style.customColors ?? DEFAULT_CUSTOM_COLORS} onChange={chooseCustom} />}
      <ul aria-label="Colores de la paleta elegida" className="flex gap-1">
        {roles.map((role) => (
          <li key={role.name} className="flex items-center gap-1 rounded-full border border-gris-300 bg-white py-1 pr-2 pl-1 text-[11px] text-gris-900">
            <span aria-hidden="true" className="size-3.5 rounded-full border border-black/10" style={{ backgroundColor: role.color }} />
            {role.name}
          </li>
        ))}
      </ul>

      <CardLabel>
        Tipografía <span className="font-normal text-gris-500">· {fonts.length}</span>
      </CardLabel>
      <div role="group" aria-label="Tipografía" className="grid grid-cols-2 gap-1.5">
        {fonts.map((font) => {
          const active = style.fontId === font.id;
          return (
            <button
              key={font.id}
              type="button"
              aria-pressed={active}
              onClick={() => dispatch({ type: "estilo", patch: { fontId: font.id } })}
              className={cn("flex h-10 min-w-0 items-center gap-2 rounded-md px-2", selectable(active))}
            >
              <span aria-hidden="true" className="w-7 shrink-0 text-center text-[20px] leading-none text-gris-900" style={{ fontFamily: font.heading }}>
                Aa
              </span>
              <span className={cn("truncate text-[12px]", active ? "font-semibold text-verde" : "text-gris-700")} style={{ fontFamily: font.body }}>
                {font.name}
              </span>
            </button>
          );
        })}
      </div>
      {upsell && (
        <p className="flex items-start gap-1.5 rounded-md bg-gris-100 px-2.5 py-2 text-[11px] leading-snug text-gris-700">
          <Icon name="lock" className="mt-px size-3.5 shrink-0" />
          <span>
            Con el plan <strong className="font-semibold text-gris-900">{upsell.name}</strong> tienes {upsell.palettes} paletas y {upsell.fonts} tipografías
            {upsell.customPalette ? ", y puedes crear tu propia paleta" : ""}.{" "}
            <Link href="/admin/sitios" className="font-semibold text-verde underline-offset-2 hover:underline">
              Ver planes
            </Link>
          </span>
        </p>
      )}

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
              <span
                aria-hidden="true"
                className="px-2.5 py-1 text-[10px] font-semibold transition-[background-color,color,border-radius] duration-500"
                style={{ borderRadius: shape.radius, backgroundColor: colors.primary, color: colors.onPrimary }}
              >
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

function FooterCard({ onEdit }: { onEdit: () => void }) {
  const { site, dispatch } = usePanel();
  const colors = paletteColors(site.style);
  const current = getFooter(site.style.footerId).id;
  return (
    <AsideCard title="Pie de página">
      <p className="text-[13px] leading-snug text-gris-700">Toma los colores de tu paleta. Lo ves al final de tu página.</p>
      <div role="group" aria-label="Plantilla del pie de página" className="grid grid-cols-2 gap-2">
        {FOOTERS.map((footer) => {
          const active = current === footer.id;
          return (
            <button
              key={footer.id}
              type="button"
              aria-pressed={active}
              title={footer.description}
              onClick={() => {
                dispatch({ type: "estilo", patch: { footerId: footer.id } });
                document.querySelector('footer[aria-label="Pie de página"]')?.scrollIntoView({ behavior: "smooth", block: "nearest" });
              }}
              className={cn("flex flex-col gap-1.5 rounded-md p-1.5 text-left", selectable(active))}
            >
              <FooterThumb id={footer.id} colors={colors} />
              <span className={cn("px-0.5 text-[11px]", active ? "font-semibold text-verde" : "text-gris-700")}>{footer.name}</span>
            </button>
          );
        })}
      </div>
      <Pill className="self-start" onClick={onEdit}>
        <Icon name="pencil-simple" className="size-4" />
        Contacto, redes y documentos
      </Pill>
    </AsideCard>
  );
}

/** Miniatura del pie con los colores reales de la paleta elegida. */
function FooterThumb({ id, colors }: { id: FooterId; colors: PaletteColors }) {
  const line = (color: string, width: string, height = 3) => (
    <span className="block rounded-full" style={{ backgroundColor: color, width, height }} />
  );
  return (
    <span aria-hidden="true" className="relative block h-[54px] overflow-hidden rounded border border-gris-150 bg-white">
      <span className="absolute inset-x-1.5 top-1.5 flex flex-col gap-1">
        {line(colors.border, "70%")}
        {line(colors.border, "45%")}
      </span>
      {id === "columnas" && (
        <span className="absolute inset-x-0 bottom-0 grid h-[30px] grid-cols-3 gap-1.5 px-1.5 pt-1.5" style={{ backgroundColor: colors.primary }}>
          {[0, 1, 2].map((item) => (
            <span key={item} className="flex flex-col gap-1">
              {line(colors.onPrimary, "80%")}
              {line(colors.onPrimary, "55%", 2)}
            </span>
          ))}
        </span>
      )}
      {id === "clasico" && (
        <span className="absolute inset-x-0 bottom-0 flex h-[26px] items-center gap-1.5 border-t px-1.5" style={{ backgroundColor: colors.surface, borderColor: colors.border }}>
          <span className="size-3 rounded-full" style={{ backgroundColor: colors.primary }} />
          {line(colors.text, "30%")}
          <span className="ml-auto flex gap-0.5">
            {[0, 1].map((item) => (
              <span key={item} className="size-2 rounded-full border" style={{ borderColor: colors.primary }} />
            ))}
          </span>
        </span>
      )}
      {id === "llamado" && (
        <span className="absolute inset-x-0 bottom-0 flex h-[30px] items-center justify-between px-1.5" style={{ backgroundColor: colors.soft }}>
          {line(colors.primary, "38%", 4)}
          <span className="h-2.5 w-7 rounded-sm" style={{ backgroundColor: colors.primary }} />
        </span>
      )}
      {id === "minimal" && (
        <span className="absolute inset-x-0 bottom-0 flex h-[28px] flex-col items-center justify-center gap-1" style={{ backgroundColor: colors.background }}>
          {line(colors.secondary, "14%", 2)}
          {line(colors.text, "34%")}
        </span>
      )}
    </span>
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
