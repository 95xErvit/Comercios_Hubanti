"use client";

import Link from "next/link";
import { useState } from "react";
import { PageTitle, PanelCard } from "@/components/panel/PanelUi";
import { usePanel } from "@/components/panel/PanelProvider";
import { SuccessAlert } from "@/components/ui/Alert";
import { Button, ButtonLink } from "@/components/ui/Button";
import { TextField } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";
import { Pill, pillClass } from "@/components/ui/Pill";
import { cn } from "@/lib/cn";
import { pageAddress, publishChecklist } from "@/lib/site";

/** Publicar: revisión final, dirección de la página y confirmación. */
export default function PublishPage() {
  const { site, dispatch, publish, showToast } = usePanel();
  const [done, setDone] = useState(false);
  const [noticeOpen, setNoticeOpen] = useState(true);
  const checklist = publishChecklist(site);
  const pending = checklist.filter((item) => !item.done);

  const fixFor: Record<string, React.ReactNode> = {
    logo: <PendingLink href="/admin/editor?editar=perfil">Editar perfil</PendingLink>,
    productos: <PendingLink href="/admin/productos/nuevo">Agregar producto</PendingLink>,
    practicas: <PendingLink href="/admin/editor?editar=practicas">Declarar prácticas</PendingLink>,
    whatsapp: (
      <Pill
        className="px-3 py-1 text-xs"
        disabled={!site.contact.whatsapp}
        onClick={() => {
          dispatch({ type: "contacto", patch: { whatsappVerified: true } });
          showToast("WhatsApp verificado");
        }}
      >
        Verificar WhatsApp
      </Pill>
    ),
  };

  if (done) {
    return (
      <div className="flex max-w-[1305px] flex-col gap-6">
        <PageTitle title="¡Tu página está publicada!" />
        <PanelCard className="mx-auto w-full max-w-[580px] gap-5 p-8">
          <p className="text-base text-gris-700">Ya cualquier persona puede verla y escribirte por WhatsApp. Compártela en tus redes.</p>
          <TextField label="Dirección de tu página" value={pageAddress(site)} readOnly />
          <div className="flex flex-wrap justify-end gap-3">
            <ButtonLink href="/admin" variant="terciario">
              Ir al inicio
            </ButtonLink>
            <ButtonLink href={`/${site.slug}`}>Ver mi página</ButtonLink>
          </div>
        </PanelCard>
      </div>
    );
  }

  return (
    <div className="flex max-w-[1305px] flex-col gap-6">
      <PageTitle title="Publicar tu página" />
      <PanelCard title="Revisa antes de publicar" className="mx-auto w-full max-w-[580px] gap-5 p-8">
        <ul className="flex flex-col gap-4">
          {checklist.map((item) => (
            <li key={item.id} className="flex items-center gap-3">
              <span
                aria-hidden="true"
                className={cn(
                  "grid size-[26px] shrink-0 place-items-center rounded-full",
                  item.done ? "bg-verde text-white" : "border border-verde text-verde",
                )}
              >
                {item.done && <CheckMark />}
              </span>
              <span className={cn("text-sm", item.done ? "text-gris-900" : "font-semibold text-gris-900")}>
                {item.label}
                <span className="sr-only">{item.done ? " (listo)" : " (pendiente)"}</span>
              </span>
              {!item.done && <span className="ml-auto">{fixFor[item.id]}</span>}
            </li>
          ))}
        </ul>

        <TextField label="Dirección de tu página" value={pageAddress(site)} readOnly hint="Con el plan Florece puedes usar tu propio dominio." />

        {pending.length > 0 ? (
          <p role="status" className="flex items-start gap-2 rounded-lg bg-gris-100 p-2 text-xs text-gris-900">
            <Icon name="check-circle" className="mt-px text-gris-500" />
            Te {pending.length === 1 ? "falta 1 paso" : `faltan ${pending.length} pasos`} para publicar.
          </p>
        ) : (
          noticeOpen && (
            <SuccessAlert
              title="Tu página será visible para todos"
              description="Podrás seguir editándola después de publicar."
              onClose={() => setNoticeOpen(false)}
            />
          )
        )}

        <div className="flex flex-wrap justify-end gap-3">
          <ButtonLink href="/admin/editor" variant="terciario">
            Seguir editando
          </ButtonLink>
          <Button
            disabled={pending.length > 0}
            onClick={() => {
              publish();
              setDone(true);
            }}
          >
            Publicar ahora
          </Button>
        </div>
      </PanelCard>
    </div>
  );
}

function PendingLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className={pillClass("blanca", "px-3 py-1 text-xs")}>
      {children}
    </Link>
  );
}

function CheckMark() {
  return (
    <svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="m2.5 6.2 2.3 2.3 4.7-5" />
    </svg>
  );
}
