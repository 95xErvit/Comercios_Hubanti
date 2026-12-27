"use client";

import Link from "next/link";
import { useState } from "react";
import { PageTitle, PanelCard } from "@/components/panel/PanelUi";
import { usePanel } from "@/components/panel/PanelProvider";
import { SuccessAlert } from "@/components/ui/Alert";
import { Button, ButtonLink } from "@/components/ui/Button";
import { TextField } from "@/components/ui/Field";
import { Icon, type IconName } from "@/components/ui/Icon";
import { Pill, pillClass } from "@/components/ui/Pill";
import { getPlan } from "@/lib/catalog";
import { cn } from "@/lib/cn";
import { pageAddress, publishChecklist, siteCrumbs, siteName } from "@/lib/site";

/** Publicar: revisión final, dirección de la página y confirmación. */
export default function PublishPage() {
  const { site, dispatch, publish, showToast } = usePanel();
  const [done, setDone] = useState(false);
  const [noticeOpen, setNoticeOpen] = useState(true);
  const checklist = publishChecklist(site);
  const pending = checklist.filter((item) => !item.done);
  const name = siteName(site).toLowerCase();
  const ownDomain = getPlan(site.plan).advanced;
  const [domain, setDomain] = useState("");

  const fixFor: Record<string, React.ReactNode> = {
    logo: <PendingLink href="/admin/editor?editar=perfil" icon="pencil-simple">Editar perfil</PendingLink>,
    productos: <PendingLink href="/admin/productos/nuevo" icon="plus">Agregar producto</PendingLink>,
    practicas: <PendingLink href="/admin/editor?editar=practicas" icon="certificate">Declarar prácticas</PendingLink>,
    whatsapp: (
      <Pill
        className="gap-1 px-3 py-1 text-xs"
        disabled={!site.contact.whatsapp}
        onClick={() => {
          dispatch({ type: "contacto", patch: { whatsappVerified: true } });
          showToast("WhatsApp verificado");
        }}
      >
        <Icon name="whatsapp-logo" className="size-3.5" />
        Verificar WhatsApp
      </Pill>
    ),
  };

  if (done) {
    return (
      <div className="flex  flex-col gap-6">
        <PageTitle breadcrumbs={[...siteCrumbs(site), { label: "Publicado" }]} title={`¡${siteName(site)} está publicada!`} />
        <PanelCard className="mx-auto w-full max-w-[580px] gap-5 p-8">
          <p className="text-base text-gris-700">Ya cualquier persona puede verla y escribirte por WhatsApp. Compártela en tus redes.</p>
          <TextField label="Dirección" icon="globe" value={pageAddress(site)} readOnly />
          {domain.trim() && <TextField label="Tu dominio" icon="globe" value={domain.trim()} readOnly hint="Te enviaremos por correo los pasos para conectarlo." />}
          <div className="flex flex-wrap justify-end gap-3">
            <ButtonLink href="/admin" variant="terciario" icon="house">
              Ir al inicio
            </ButtonLink>
            <ButtonLink href={`/${site.slug}`} icon="eye" target="_blank">
              Ver {name}
            </ButtonLink>
          </div>
        </PanelCard>
      </div>
    );
  }

  return (
    <div className="flex  flex-col gap-6">
      <PageTitle breadcrumbs={[...siteCrumbs(site), { label: "Publicar" }]} title={`Publicar ${name}`} />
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

        <TextField
          label="Dirección"
          icon="globe"
          value={pageAddress(site)}
          readOnly
          hint={ownDomain ? undefined : "Con el plan Florece puedes usar tu propio dominio."}
        />
        {ownDomain && (
          <TextField
            label="Dominio propio (opcional)"
            icon="globe"
            placeholder="www.tunegocio.com"
            value={domain}
            onChange={(event) => setDomain(event.target.value)}
            hint="Incluido en tu plan Florece. Te ayudamos a conectarlo después de publicar."
          />
        )}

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
          <ButtonLink href="/admin/editor" variant="terciario" icon="pencil-simple">
            Seguir editando
          </ButtonLink>
          <Button
            icon="rocket-launch"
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

function PendingLink({ href, icon, children }: { href: string; icon: IconName; children: React.ReactNode }) {
  return (
    <Link href={href} className={pillClass("blanca", "gap-1 px-3 py-1 text-xs")}>
      <Icon name={icon} className="size-3.5" />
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
