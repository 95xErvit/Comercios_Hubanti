"use client";

import { usePanel } from "@/components/panel/PanelProvider";
import { SitePreview } from "@/components/panel/SitePreview";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { getLayout, layoutOf, suggestionText } from "@/lib/layouts";
import type { LayoutId } from "@/lib/types";

/** Vista previa de una disposición con el contenido real del comercio (y sus colores y fuentes). */
export function TemplatePreviewModal({
  layoutId,
  onClose,
  onUse,
}: {
  layoutId: LayoutId | null;
  onClose: () => void;
  onUse: (layoutId: LayoutId) => void;
}) {
  const { site } = usePanel();
  const info = layoutId ? getLayout(layoutId) : null;
  return (
    <Modal
      open={layoutId !== null}
      onClose={onClose}
      title={info ? info.name : ""}
      description="Así se vería tu sitio con esta disposición. Tus colores, fuentes, fotos, textos y productos se mantienen."
      className="max-w-[860px]"
      footer={
        layoutId && (
          <>
            <Button variant="terciario" icon="x" onClick={onClose}>
              Cerrar
            </Button>
            {layoutId !== layoutOf(site).id && (
              <Button icon="swap" onClick={() => onUse(layoutId)}>
                Usar esta
              </Button>
            )}
          </>
        )
      }
    >
      {layoutId && info && (
        <div className="flex flex-col gap-3">
          <SitePreview site={{ ...site, layoutId }} className="h-[420px]" />
          <p className="text-sm text-gris-700">
            {info.description} {suggestionText(info)}.
          </p>
        </div>
      )}
    </Modal>
  );
}
