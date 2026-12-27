"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { PageTitle } from "@/components/panel/PanelUi";
import { usePanel } from "@/components/panel/PanelProvider";
import { SitePreview } from "@/components/panel/SitePreview";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Modal } from "@/components/ui/Modal";
import { Tag } from "@/components/ui/Tag";
import { getPlan, planForSite, SITE_KINDS, type Plan, type SiteKind } from "@/lib/catalog";
import { cn } from "@/lib/cn";
import { formatPlanPrice } from "@/lib/format";
import { pageAddress } from "@/lib/site";
import type { Site } from "@/lib/types";

/**
 * Mis sitios: los sitios que el plan permite (landing, web, tienda).
 * Se elige cuál editar; los que el plan no incluye muestran a qué plan pertenecen.
 */
export default function MySitesPage() {
  const router = useRouter();
  const { account, site: active, selectSite, changePlan, showToast } = usePanel();
  const plan = getPlan(account.plan);
  const [upgrade, setUpgrade] = useState<Plan | null>(null);

  const edit = (site: Site) => {
    selectSite(site.id);
    router.push("/admin/editor");
  };

  return (
    <div className="flex flex-col gap-6">
      <PageTitle
        breadcrumbs={[{ label: "Editor de web" }, { label: "Mis sitios" }]}
        title="Mis sitios"
        description="Según tu plan puedes tener una landing, una web con catálogo de productos y una tienda en línea. Elige cuál quieres editar: cada sitio tiene su propia dirección, páginas y estilo."
        actions={
          <p className="flex items-center gap-2 rounded-full border border-gris-300 bg-white px-4 py-2 text-sm text-gris-700">
            <Icon name="certificate" className="size-4 text-gris-900" />
            Plan <strong className="font-semibold text-gris-900">{plan.name}</strong> · {account.sites.length} de {SITE_KINDS.length} sitios
          </p>
        }
      />

      <ul className="entrada-escalonada grid grid-cols-3 items-stretch gap-6">
        {SITE_KINDS.map((kind) => {
          const site = account.sites.find((item) => item.siteType === kind.id);
          return site ? (
            <SiteCard key={kind.id} kind={kind} site={site} active={site.id === active.id} onEdit={() => edit(site)} />
          ) : (
            <LockedCard key={kind.id} kind={kind} onUpgrade={() => setUpgrade(planForSite(kind.id))} />
          );
        })}
      </ul>

      <UpgradeModal
        plan={upgrade}
        onClose={() => setUpgrade(null)}
        onConfirm={(next) => {
          changePlan(next.id);
          setUpgrade(null);
          showToast(`Ahora tienes el plan ${next.name}: tus sitios nuevos quedaron en borrador`);
        }}
      />
    </div>
  );
}

function Includes({ kind }: { kind: SiteKind }) {
  return (
    <ul className="flex flex-col gap-1.5 text-sm text-gris-700">
      {kind.includes.map((item) => (
        <li key={item} className="flex items-center gap-2">
          <Icon name="check" className="size-3.5 text-verde" />
          {item}
        </li>
      ))}
    </ul>
  );
}

function SiteCard({ kind, site, active, onEdit }: { kind: SiteKind; site: Site; active: boolean; onEdit: () => void }) {
  const published = site.status === "publicado";
  return (
    <li
      className={cn(
        "flex flex-col gap-4 rounded-xl bg-white p-4 transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-[0_14px_32px_-18px_rgb(43_44_43/0.35)]",
        active ? "border-2 border-verde" : "border border-gris-300",
      )}
    >
      <SitePreview site={site} className="h-44" />
      <div className="flex flex-wrap items-center gap-2">
        <Icon name={kind.icon} className="size-5 text-gris-900" />
        <h2 className="text-lg font-semibold text-gris-900">{kind.mine}</h2>
        <Tag>{published ? "Publicado" : "Borrador"}</Tag>
        {active && <span className="text-xs text-verde">Editando ahora</span>}
      </div>
      <p className="text-sm text-gris-700">{kind.description}</p>
      <Includes kind={kind} />
      <a
        href={`/${site.slug}`}
        target="_blank"
        rel="noreferrer"
        className="mt-auto self-start text-sm text-gris-700 underline-offset-4 hover:text-verde hover:underline"
      >
        {pageAddress(site)}
      </a>
      <div className="flex flex-wrap items-center gap-3">
        <Button icon="pencil-simple" onClick={onEdit}>
          Editar {kind.name.toLowerCase()}
        </Button>
        <ButtonLink href={`/${site.slug}`} variant="terciario" icon="eye" target="_blank">
          Ver
        </ButtonLink>
      </div>
    </li>
  );
}

function LockedCard({ kind, onUpgrade }: { kind: SiteKind; onUpgrade: () => void }) {
  const plan = planForSite(kind.id);
  return (
    <li className="flex flex-col gap-4 rounded-xl border border-dashed border-gris-500 bg-gris-50 p-4">
      <div aria-hidden="true" className="relative grid h-44 place-items-center overflow-hidden rounded-lg bg-gris-150">
        <div className="absolute inset-4 flex flex-col gap-2 opacity-60">
          <span className="h-10 rounded-md bg-gris-300" />
          <span className="flex gap-2">
            {[1, 2, 3, 4].map((item) => (
              <span key={item} className="h-1.5 w-10 rounded-full bg-gris-300" />
            ))}
          </span>
          <span className="grid flex-1 grid-cols-3 gap-2">
            {[1, 2, 3].map((item) => (
              <span key={item} className="rounded-md bg-gris-300" />
            ))}
          </span>
        </div>
        <span className="relative grid size-12 place-items-center rounded-full bg-white shadow-sm">
          <Icon name="lock" className="size-5 text-gris-900" />
        </span>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Icon name={kind.icon} className="size-5 text-gris-700" />
        <h2 className="text-lg font-semibold text-gris-700">{kind.mine}</h2>
        <Tag>Plan {plan.name}</Tag>
      </div>
      <p className="text-sm text-gris-700">{kind.description}</p>
      <Includes kind={kind} />
      <div className="mt-auto flex flex-wrap items-center gap-3">
        <Button variant="secundario" icon="rocket-launch" onClick={onUpgrade}>
          Mejorar a {plan.name}
        </Button>
      </div>
    </li>
  );
}

function UpgradeModal({ plan, onClose, onConfirm }: { plan: Plan | null; onClose: () => void; onConfirm: (plan: Plan) => void }) {
  return (
    <Modal
      open={plan !== null}
      onClose={onClose}
      title={plan ? `Mejorar al plan ${plan.name}` : ""}
      description={plan ? `${formatPlanPrice(plan.monthly)} COP/mes · o ${formatPlanPrice(plan.yearly)} COP/año` : undefined}
      className="max-w-[560px]"
      footer={
        plan && (
          <>
            <Button variant="terciario" icon="x" onClick={onClose}>
              Cancelar
            </Button>
            <Button icon="rocket-launch" onClick={() => onConfirm(plan)}>
              Mejorar a {plan.name}
            </Button>
          </>
        )
      }
    >
      {plan && (
        <>
          <ul className="flex flex-col gap-2 text-sm text-gris-900">
            {plan.features.map((feature) => (
              <li key={feature} className="flex items-center gap-2">
                <Icon name="check" className="size-4 text-verde" />
                {feature}
              </li>
            ))}
          </ul>
          <p className="rounded-lg bg-gris-100 px-4 py-3 text-sm text-gris-700">
            Creamos tus sitios nuevos con el mismo perfil, estilo, prácticas y productos. Quedan en borrador hasta que los publiques.
            Esta versión es de prueba: no se hace ningún cobro.
          </p>
        </>
      )}
    </Modal>
  );
}
