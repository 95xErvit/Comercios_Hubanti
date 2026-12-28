"use client";

import { usePanel } from "@/components/panel/PanelProvider";
import { SitePreview } from "@/components/panel/SitePreview";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { getTemplate } from "@/lib/catalog";
import type { TemplateId } from "@/lib/types";

/** Vista previa de una disposición con el contenido real del comercio. */
export function TemplatePreviewModal({
  template,
  onClose,
  onUse,
}: {
  template: TemplateId | null;
  onClose: () => void;
  onUse: (template: TemplateId) => void;
}) {
  const { site } = usePanel();
  const info = template ? getTemplate(template) : null;
  return (
    <Modal
      open={template !== null}
      onClose={onClose}
      title={info ? info.name : ""}
      description="Así se vería tu sitio con esta disposición. Tus fotos, textos y productos se mantienen."
      className="max-w-[860px]"
      footer={
        template && (
          <>
            <Button variant="terciario" icon="x" onClick={onClose}>
              Cerrar
            </Button>
            {template !== site.template && <Button icon="swap" onClick={() => onUse(template)}>Usar esta</Button>}
          </>
        )
      }
    >
      {template && <SitePreview site={{ ...site, template }} className="h-[420px]" />}
    </Modal>
  );
}
