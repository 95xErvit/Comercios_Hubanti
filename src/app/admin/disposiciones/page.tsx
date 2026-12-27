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
import { getSiteKind, TEMPLATES } from "@/lib/catalog";
import { cn } from "@/lib/cn";
import { isMultiPage, siteCrumbs } from "@/lib/site";
import type { TemplateId } from "@/lib/types";

/**
 * Disposición del sitio: cómo se acomodan la portada, los productos y las secciones.
 * Todas empiezan en gris; el comercio pone sus colores, logo y fotos. Disponible en los tres planes.
 */
export default function LayoutsPage() {
  const router = useRouter();
  const { site, dispatch, flags, updateFlags, showToast } = usePanel();
  const [preview, setPreview] = useState<TemplateId | null>(null);
  const showNotice = !flags.dismissed.includes("plantilla-no-borra");
  const multiPage = isMultiPage(site);

  return (
    <div className="flex  flex-col gap-6">
      <PageTitle
        breadcrumbs={[...siteCrumbs(site), { label: "Disposición de tu sitio" }]}
        title="Disposición de tu sitio"
        description="La disposición define cómo se acomodan tu portada, tus productos y tus secciones. Elige la que más se parezca a tu negocio: luego le pones tus colores, logo y fotos. Toca una para probarla. Tus fotos, textos y productos se mantienen."
        actions={
          <ButtonLink href="/admin/editor" variant="terciario" icon="arrow-left">
            Volver al editor
          </ButtonLink>
        }
      />

      <p className="flex flex-wrap items-center gap-2.5 text-sm text-gris-700">
        <Icon name={getSiteKind(site.siteType).icon} className="size-4 text-gris-900" />
        Se aplica a <strong className="font-semibold text-gris-900">{getSiteKind(site.siteType).mine}</strong>
        {multiPage ? "· con pestañas en el menú" : "· en una sola página"}
      </p>

      <ul className="entrada-escalonada grid grid-cols-3 items-start gap-6">
        {TEMPLATES.map((template) => {
          const current = site.template === template.id;
          return (
            <li
              key={template.id}
              className={cn(
                "flex flex-col gap-4 rounded-xl bg-white p-4 transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-1 hover:shadow-[0_14px_32px_-18px_rgb(43_44_43/0.35)]",
                current ? "border-2 border-verde" : "border border-gris-300",
              )}
            >
              <TemplateThumb template={template.id} multiPage={multiPage} />
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base font-semibold text-gris-900">{template.name}</h2>
                {current && <Tag>Usando ahora</Tag>}
              </div>
              <p className="text-sm text-gris-700">{template.description}</p>
              <div className="flex flex-wrap items-center gap-3">
                {current ? (
                  <ButtonLink href="/admin/editor" variant="secundario" icon="palette">
                    Personalizar
                  </ButtonLink>
                ) : (
                  <Button
                    icon="swap"
                    onClick={() => {
                      dispatch({ type: "plantilla", template: template.id });
                      showToast(`Ahora usas la disposición ${template.shortName}`);
                    }}
                  >
                    Usar esta
                  </Button>
                )}
                <Pill onClick={() => setPreview(template.id)}>
                  <Icon name="eye" className="size-4" />
                  Vista previa
                </Pill>
              </div>
            </li>
          );
        })}
      </ul>

      {showNotice && (
        <SuccessAlert
          title="Cambiar de disposición no borra nada"
          description="Tus fotos, textos, productos y prácticas pasan a la nueva disposición. Puedes volver a la anterior cuando quieras."
          onClose={() => updateFlags({ dismissed: [...flags.dismissed, "plantilla-no-borra"] })}
        />
      )}

      <TemplatePreviewModal
        template={preview}
        onClose={() => setPreview(null)}
        onUse={(template) => {
          dispatch({ type: "plantilla", template });
          setPreview(null);
          showToast("Disposición aplicada");
          router.push("/admin/editor");
        }}
      />
    </div>
  );
}

/** Esquema gris de cada disposición, como en el Figma. */
function TemplateThumb({ template, multiPage }: { template: TemplateId; multiPage: boolean }) {
  const bar = "rounded-full bg-gris-500";
  const block = "rounded-md bg-gris-300";
  return (
    <div aria-hidden="true" className="flex aspect-[385/226] flex-col gap-2.5 overflow-hidden rounded-lg bg-gris-150 p-3.5">
      <div className="flex items-center justify-between">
        <span className={cn(bar, "h-3 w-12 rounded")} />
        <span className="flex gap-1.5">
          {[1, 2, 3].map((item) => (
            <span key={item} className="h-1.5 w-7 rounded-full bg-gris-300" />
          ))}
        </span>
      </div>
      {multiPage && (
        <div className="flex gap-3 border-b border-gris-300 pb-1.5">
          {[10, 8, 12, 9].map((width, index) => (
            <span key={index} className={cn("h-1.5 rounded-full", index === 0 ? "bg-gris-700" : "bg-gris-300")} style={{ width: width * 4 }} />
          ))}
        </div>
      )}
      {template === "alimentos" && (
        <>
          <div className="flex flex-1 gap-3">
            <div className="flex flex-1 flex-col gap-1.5 pt-1">
              <span className={cn(bar, "h-2.5 w-4/5")} />
              <span className="h-1.5 w-3/5 rounded-full bg-gris-300" />
              <span className={cn(bar, "mt-2 h-4 w-2/5 rounded bg-gris-700")} />
            </div>
            <span className={cn(block, "w-[40%]")} />
          </div>
          <div className="grid h-[28%] grid-cols-4 gap-1.5">
            {[1, 2, 3, 4].map((item) => (
              <span key={item} className={block} />
            ))}
          </div>
        </>
      )}
      {template === "artesania" && (
        <div className="grid flex-1 grid-cols-6 grid-rows-[3fr_2.5fr_1.5fr] gap-1.5">
          <span className={cn(block, "col-span-6")} />
          <span className={cn(block, "col-span-3")} />
          <span className={cn(block, "col-span-3")} />
          <span className={cn(block, "col-span-2")} />
          <span className={cn(block, "col-span-2")} />
          <span className={cn(block, "col-span-2")} />
        </div>
      )}
      {template === "servicios" && (
        <div className="flex flex-1 flex-col items-center gap-1.5">
          <span className="size-10 rounded-full bg-gris-500" />
          <span className={cn(bar, "h-2 w-2/5")} />
          <span className="h-1 w-1/3 rounded-full bg-gris-300" />
          <span className="h-3 w-1/5 rounded bg-gris-700" />
          <div className="mt-1 flex w-full flex-1 flex-col gap-1">
            {[1, 2, 3].map((item) => (
              <span key={item} className="flex flex-1 items-center gap-2 rounded bg-white px-2">
                <span className="size-3 rounded-full bg-gris-300" />
                <span className="h-1.5 w-2/5 rounded-full bg-gris-500" />
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
