"use client";

import { useState } from "react";
import { PageTitle } from "@/components/panel/PanelUi";
import { usePanel } from "@/components/panel/PanelProvider";
import { SuccessAlert } from "@/components/ui/Alert";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Pill } from "@/components/ui/Pill";
import { Tag } from "@/components/ui/Tag";
import { TEMPLATES } from "@/lib/catalog";
import { cn } from "@/lib/cn";
import type { SiteType, TemplateId } from "@/lib/types";
import { TemplatePreviewModal } from "@/components/panel/TemplatePreviewModal";
import { useRouter } from "next/navigation";

/** Galería de plantillas: todas empiezan en gris; el comercio pone sus colores, logo y fotos. */
export default function TemplatesPage() {
  const router = useRouter();
  const { site, dispatch, flags, updateFlags, showToast } = usePanel();
  const [view, setView] = useState<SiteType>(site.siteType);
  const [preview, setPreview] = useState<TemplateId | null>(null);
  const showNotice = !flags.dismissed.includes("plantilla-no-borra");

  return (
    <div className="flex max-w-[1305px] flex-col gap-6">
      <PageTitle
        title="Plantillas"
        description="Todas las plantillas empiezan en gris. Elige la que más se parezca a tu negocio y luego ponle tus colores, logo y fotos."
        actions={
          <ButtonLink href="/admin/editor" variant="terciario">
            Volver al editor
          </ButtonLink>
        }
      />

      <div role="group" aria-labelledby="ver-como" className="flex flex-wrap items-center gap-2.5">
        <span id="ver-como" className="text-sm font-semibold text-gris-900">
          Ver como:
        </span>
        <Pill variant={view === "landing" ? "oscura" : "blanca"} aria-pressed={view === "landing"} onClick={() => setView("landing")}>
          Landing (1 página)
        </Pill>
        <Pill variant={view === "web" ? "oscura" : "blanca"} aria-pressed={view === "web"} onClick={() => setView("web")}>
          Web completa (varias páginas)
        </Pill>
        <Tag>Plan Florece</Tag>
      </div>

      <ul className="grid grid-cols-3 items-start gap-6">
        {TEMPLATES.map((template) => {
          const current = site.template === template.id;
          return (
            <li
              key={template.id}
              className={cn(
                "flex flex-col gap-4 rounded-xl bg-white p-4",
                current ? "border-2 border-verde" : "border border-gris-300",
              )}
            >
              <TemplateThumb template={template.id} view={view} />
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base font-semibold text-gris-900">{template.name}</h2>
                {current && <Tag>Usando ahora</Tag>}
              </div>
              <p className="text-sm text-gris-700">{template.description}</p>
              <div className="flex flex-wrap items-center gap-3">
                {current ? (
                  <ButtonLink href="/admin/editor" variant="secundario">
                    Personalizar
                  </ButtonLink>
                ) : (
                  <Button
                    onClick={() => {
                      dispatch({ type: "plantilla", template: template.id });
                      if (view !== site.siteType) dispatch({ type: "tipo-sitio", siteType: view });
                      showToast(`Ahora usas la plantilla ${template.shortName}`);
                    }}
                  >
                    Usar esta
                  </Button>
                )}
                <Pill onClick={() => setPreview(template.id)}>Vista previa</Pill>
              </div>
            </li>
          );
        })}
      </ul>

      {showNotice && (
        <SuccessAlert
          title="Cambiar de plantilla no borra nada"
          description="Tus fotos, textos, productos y prácticas pasan a la nueva plantilla. Puedes volver a la anterior cuando quieras."
          onClose={() => updateFlags({ dismissed: [...flags.dismissed, "plantilla-no-borra"] })}
        />
      )}

      <TemplatePreviewModal
        template={preview}
        siteType={view}
        onClose={() => setPreview(null)}
        onUse={(template) => {
          dispatch({ type: "plantilla", template });
          if (view !== site.siteType) dispatch({ type: "tipo-sitio", siteType: view });
          setPreview(null);
          showToast("Plantilla aplicada");
          router.push("/admin/editor");
        }}
      />
    </div>
  );
}

/** Esquema gris de cada plantilla, como en el Figma. */
function TemplateThumb({ template, view }: { template: TemplateId; view: SiteType }) {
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
      {view === "web" && (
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
