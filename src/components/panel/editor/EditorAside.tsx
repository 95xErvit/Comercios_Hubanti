"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { CardLabel, PanelCard } from "@/components/panel/PanelUi";
import { usePanel } from "@/components/panel/PanelProvider";
import { Icon } from "@/components/ui/Icon";
import { Toggle } from "@/components/ui/Choices";
import { Pill, pillClass } from "@/components/ui/Pill";
import { SalesSettingsModal } from "@/components/panel/SalesSettingsModal";
import { ColorPicker } from "./ColorPicker";
import { Tag } from "@/components/ui/Tag";
import { LayoutThumb } from "@/components/panel/LayoutThumb";
import { getPlan, PLANS } from "@/lib/catalog";
import { layoutOf, layoutsFor, suggestionText } from "@/lib/layouts";
import { cn } from "@/lib/cn";
import { prePublishChecklist } from "@/lib/site";
import {
  BUTTON_SHAPES,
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

/** Columna derecha del editor: tema, estilo, pie, pagos y envíos (tienda) y lista antes de publicar. */
export function EditorAside({ onEditFooter }: { onEditFooter: () => void }) {
  const { site } = usePanel();
  return (
    <aside aria-label="Ajustes de tu sitio" className="flex flex-col gap-4">
      {site.siteType === "tienda" && <CommerceCard />}
      <TemplateCard />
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
  const current = layoutOf(site);
  const layouts = layoutsFor(site.siteType);
  const colors = paletteColors(site.style);
  return (
    <AsideCard title="Temas">
      <p className="text-[13px] leading-snug text-gris-700">
        Define cómo se acomodan tu portada, tus productos y tus secciones. Toca uno para probarlo. Tus colores, fotos,
        textos y productos se mantienen.
      </p>
      <div
        role="group"
        aria-label="Temas"
        className={cn("grid justify-items-center gap-x-2 gap-y-3", layouts.length > 5 ? "grid-cols-4" : "grid-cols-3")}
      >
        {layouts.map((layout) => {
          const active = current.id === layout.id;
          return (
            <button
              key={layout.id}
              type="button"
              aria-pressed={active}
              onClick={() => {
                dispatch({ type: "disposicion", layoutId: layout.id });
                showToast(`Tema ${layout.name} aplicado`);
              }}
              className="group animar-seleccion flex flex-col items-center gap-1 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-verde"
            >
              <span
                aria-hidden="true"
                className={cn(
                  "grid size-[56px] place-items-center rounded-full border-2 p-[3px] transition-colors",
                  active ? "border-verde" : "border-gris-300 group-hover:border-gris-500",
                )}
              >
                <span className={cn("size-full overflow-hidden rounded-full transition-transform duration-300", active ? "scale-100" : "scale-90 group-hover:scale-95")}>
                  <LayoutThumb layout={layout} colors={colors} compact className="size-full rounded-none border-0 p-2" />
                </span>
              </span>
              <span className={cn("text-[11px]", active ? "font-semibold text-gris-900" : "text-gris-700")}>{layout.name}</span>
            </button>
          );
        })}
      </div>
      <p className="text-xs leading-snug text-gris-700">
        <strong className="font-semibold text-gris-900">{current.name}.</strong> {suggestionText(current)}.
      </p>
      <Link href="/admin/temas" className={pillClass("blanca", "self-start text-[13px]")}>
        <Icon name="squares-four" className="size-4" />
        Ver todos los temas
      </Link>
    </AsideCard>
  );
}

/** 6.1 "Ventas en línea" (tienda, plan Florece): resumen rápido y "Configurar ventas". */
function CommerceCard() {
  const { site, dispatch, showToast } = usePanel();
  const [open, setOpen] = useState(false);
  const { commerce } = site;
  const online = commerce.paymentMethods.some((method) => method !== "contraentrega");
  return (
    <PanelCard title="Ventas en línea" meta={<Tag icon={false}>Florece</Tag>} className="gap-3 p-5">
      <Toggle
        label="Carrito de compras"
        checked={commerce.cart}
        onChange={(cart) => {
          // Sin carrito, el botón de WhatsApp vuelve: es la única forma de pedir.
          dispatch({ type: "comercio", patch: cart ? { cart } : { cart, whatsappButton: true } });
          showToast(cart ? "Carrito activado" : "Sin carrito: los pedidos llegan por WhatsApp");
        }}
      />
      <Toggle
        label="Botón de WhatsApp"
        checked={commerce.whatsappButton}
        disabled={!commerce.cart}
        onChange={(whatsappButton) => dispatch({ type: "comercio", patch: { whatsappButton } })}
      />
      <Toggle
        label="Pago en línea"
        checked={commerce.onlinePayments}
        disabled={!online}
        onChange={(onlinePayments) => {
          dispatch({ type: "comercio", patch: { onlinePayments } });
          showToast(onlinePayments ? "Tus clientes ya pueden pagar en línea" : "Pago en línea apagado");
        }}
      />
      <div className="flex flex-wrap gap-2 pt-1">
        <Pill className="text-[13px]" onClick={() => setOpen(true)}>
          <Icon name="gear" className="size-4" />
          Configurar ventas
        </Pill>
        <a href={`/${site.slug}?pagina=productos`} target="_blank" rel="noreferrer" className={pillClass("blanca", "text-[13px]")}>
          <Icon name="eye" className="size-4" />
          Ver como cliente
        </a>
      </div>
      <SalesSettingsModal open={open} onClose={() => setOpen(false)} />
    </PanelCard>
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

function StyleCard() {
  const { site, dispatch, openPlans } = usePanel();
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
  const upsell = PLANS.find((option) => option.palettes > plan.palettes || option.fonts > plan.fonts);

  const chooseCustom = (patch: Partial<CustomColors>) => dispatch({ type: "colores", patch });

  return (
    <AsideCard title="Estilo de tu página">
      <CardLabel>
        Paleta de color <span className="font-normal text-gris-500">· {palettes.length + 1}</span>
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
        {/* Paleta personalizada: en todos los planes, con cualquier color. */}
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
      </div>
      {custom && tableOpen && <ColorPicker colors={style.customColors ?? DEFAULT_CUSTOM_COLORS} onChange={chooseCustom} />}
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
.{" "}
            <button type="button" onClick={() => openPlans()} className="font-semibold text-verde underline-offset-2 hover:underline">
              Ver planes
            </button>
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
