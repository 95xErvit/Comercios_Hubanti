"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { PageTitle } from "@/components/panel/PanelUi";
import { usePanel } from "@/components/panel/PanelProvider";
import { TemplatePreviewModal } from "@/components/panel/TemplatePreviewModal";
import { SuccessAlert } from "@/components/ui/Alert";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Pill } from "@/components/ui/Pill";
import { Tag } from "@/components/ui/Tag";
import { LayoutThumb } from "@/components/panel/LayoutThumb";
import { getSiteKind } from "@/lib/catalog";
import { cn } from "@/lib/cn";
import { isMultiPage, siteCrumbs } from "@/lib/site";
import { layoutOf, layoutsFor, suggestionText } from "@/lib/layouts";
import { paletteColors } from "@/lib/theme";
import type { LayoutId } from "@/lib/types";

/**
 * Temas del sitio: cómo se acomodan la portada, los productos y las secciones.
 * Todas empiezan en gris; el comercio pone sus colores, logo y fotos. Disponible en los tres planes.
 */
export default function LayoutsPage() {
  const router = useRouter();
  const { site, dispatch, flags, updateFlags, showToast } = usePanel();
  const [preview, setPreview] = useState<LayoutId | null>(null);
  const currentId = layoutOf(site).id;
  const layouts = layoutsFor(site.siteType);
  const colors = paletteColors(site.style);
  const showNotice = !flags.dismissed.includes("plantilla-no-borra");
  const multiPage = isMultiPage(site);

  return (
    <div className="flex  flex-col gap-6">
      <PageTitle
        breadcrumbs={[...siteCrumbs(site), { label: "Temas" }]}
        title="Temas"
        description="El tema define cómo se acomodan tu portada, tus productos y tus secciones. Elige el que más se parezca a tu negocio: tus colores, fuentes, logo y fotos se mantienen. Toca uno para probarlo."
        actions={
          <ButtonLink href="/admin/editor" variant="terciario" icon="arrow-left">
            Volver al editor
          </ButtonLink>
        }
      />

      <p className="flex flex-wrap items-center gap-2.5 text-sm text-gris-700">
        <Icon name={getSiteKind(site.siteType).icon} className="size-4 text-gris-900" />
        Se aplica a <strong className="font-semibold text-gris-900">{getSiteKind(site.siteType).mine}</strong>
        {multiPage ? "· con pestañas en el menú" : "· en una sola página"} · {layouts.length} temas
      </p>

      <ul className={cn("entrada-escalonada grid grid-cols-2 gap-5", layouts.length > 5 ? "xl:grid-cols-4" : "xl:grid-cols-3")}>
        {layouts.map((layout) => {
          const current = currentId === layout.id;
          return (
            <li
              key={layout.id}
              className={cn(
                "flex flex-col gap-4 rounded-xl bg-white p-4 transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-1 hover:shadow-[0_14px_32px_-18px_rgb(43_44_43/0.35)]",
                current ? "border-2 border-verde" : "border border-gris-300",
              )}
            >
              <button
                type="button"
                onClick={() => setPreview(layout.id)}
                aria-label={`Vista previa de ${layout.name}`}
                className="group rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-verde"
              >
                <LayoutThumb layout={layout} colors={colors} multiPage={multiPage} className="aspect-[385/226] transition-transform duration-300 group-hover:scale-[1.02]" />
              </button>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base font-semibold text-gris-900">{layout.name}</h2>
                {current && <Tag>Usando ahora</Tag>}
              </div>
              <p className="text-sm text-gris-700">{layout.description}</p>
              <p className="-mt-2 text-xs text-gris-700">{suggestionText(layout)}.</p>
              <div className="mt-auto flex flex-wrap items-center gap-2">
                {current ? (
                  <ButtonLink href="/admin/editor" variant="secundario" icon="palette">
                    Personalizar
                  </ButtonLink>
                ) : (
                  <Button
                    icon="swap"
                    onClick={() => {
                      dispatch({ type: "disposicion", layoutId: layout.id });
                      showToast(`Ahora usas el tema ${layout.name}`);
                    }}
                  >
                    Usar este
                  </Button>
                )}
                <Pill onClick={() => setPreview(layout.id)} aria-label={`Vista previa de ${layout.name}`} title="Vista previa">
                  <Icon name="eye" className="size-4" />
                  <span className="2xl:inline hidden">Vista previa</span>
                </Pill>
              </div>
            </li>
          );
        })}
      </ul>

      {showNotice && (
        <SuccessAlert
          title="Cambiar de tema no borra nada"
          description="Tus colores, fuentes, fotos, textos, productos y prácticas pasan al nuevo tema. Puedes volver al anterior cuando quieras."
          onClose={() => updateFlags({ dismissed: [...flags.dismissed, "plantilla-no-borra"] })}
        />
      )}

      <TemplatePreviewModal
        layoutId={preview}
        onClose={() => setPreview(null)}
        onUse={(layoutId) => {
          dispatch({ type: "disposicion", layoutId });
          setPreview(null);
          showToast("Tema aplicado");
          router.push("/admin/editor");
        }}
      />
    </div>
  );
}
