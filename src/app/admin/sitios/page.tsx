"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { CreateSiteModal } from "@/components/panel/CreateSiteModal";
import { PageTitle, PanelCard } from "@/components/panel/PanelUi";
import { usePanel } from "@/components/panel/PanelProvider";
import { SitePreview } from "@/components/panel/SitePreview";
import { SuccessAlert } from "@/components/ui/Alert";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Counter } from "@/components/ui/Counter";
import { Icon } from "@/components/ui/Icon";
import { Tag } from "@/components/ui/Tag";
import { planAllows } from "@/lib/account";
import { getPlan, planForSite, SITE_KINDS, type SiteKind } from "@/lib/catalog";
import { cn } from "@/lib/cn";
import { nextSteps, pageAddress, siteLabel } from "@/lib/site";
import type { Site, SiteType } from "@/lib/types";

/**
 * Mis sitios: landing, web y tienda según el plan.
 * - Sitio creado: se edita o se ve.
 * - Incluido en el plan pero sin crear: "Crear" abre "Crea tu web completa".
 * - No incluido: bloqueado con "Mejorar a…", que lleva al cambio de plan y al pago.
 *   Si el comercio bajó de plan, el sitio sigue guardado como borrador.
 */
export default function MySitesPage() {
  return (
    <Suspense>
      <MySites />
    </Suspense>
  );
}

type Creatable = Exclude<SiteType, "landing">;

function MySites() {
  const router = useRouter();
  const params = useSearchParams();
  const { account, site: active, selectSite, flags, updateFlags, openPlans } = usePanel();
  const plan = getPlan(account.plan);
  const requested = params.get("crear");
  const [creating, setCreating] = useState<Creatable | null>(() =>
    (requested === "web" || requested === "tienda") && planAllows(account, requested) && !account.sites.some((item) => item.siteType === requested)
      ? requested
      : null,
  );
  const steps = nextSteps(active, flags.practicesReviewed);
  const notice = !flags.dismissed.includes("plantilla-no-borra");

  const edit = (site: Site) => {
    selectSite(site.id);
    router.push("/admin/editor");
  };

  const closeCreate = () => {
    setCreating(null);
    if (requested) router.replace("/admin/sitios", { scroll: false });
  };

  return (
    <div className="flex flex-col gap-6">
      <PageTitle
        breadcrumbs={[{ label: "Editor de web" }, { label: "Mis sitios" }]}
        title="Mis sitios"
        description="Todos los sitios empiezan con tu logo, tus colores y tus productos. Elige cuál quieres editar: cada uno tiene su propia dirección, páginas y estilo."
        actions={
          <>
            <button
              type="button"
              onClick={() => openPlans()}
              className="flex items-center gap-2 rounded-full border border-gris-300 bg-white px-4 py-2 text-sm text-gris-700 transition-colors hover:border-gris-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-verde"
            >
              Mi plan <Tag icon={false}>Plan {plan.name}</Tag>
            </button>

            <ButtonLink href="/admin/editor" variant="terciario" icon="pencil-simple">
              Volver al editor
            </ButtonLink>
          </>
        }
      />

      <ul className="entrada-escalonada grid grid-cols-3 items-stretch gap-6">
        {SITE_KINDS.map((kind) => {
          const site = account.sites.find((item) => item.siteType === kind.id);
          const allowed = planAllows(account, kind.id);
          if (site && allowed) {
            return <SiteCard key={kind.id} kind={kind} site={site} active={site.id === active.id} onEdit={() => edit(site)} />;
          }
          if (allowed && kind.id !== "landing") {
            return <CreateCard key={kind.id} kind={kind} onCreate={() => setCreating(kind.id as Creatable)} />;
          }
          return <LockedCard key={kind.id} kind={kind} saved={Boolean(site)} onUpgrade={() => openPlans(planForSite(kind.id).id)} />;
        })}
      </ul>

      {/* Cuando todo está hecho y publicado, no quedan pasos que mostrar. */}
      {steps.some((step) => !step.done) && (
        <PanelCard title="Próximos pasos para publicar">
          <ol className="flex flex-col gap-4">
            {steps.map((step, index) => (
              <li key={step.id} className="flex items-center gap-3">
                <Counter value={index + 1} filled={step.done} />
                <span className={cn("text-base", step.done ? "text-gris-700" : "font-semibold text-gris-900")}>
                  {step.label}
                  <span className="sr-only">{step.done ? " (hecho)" : " (pendiente)"}</span>
                </span>
              </li>
            ))}
          </ol>
        </PanelCard>
      )}

      {notice && (
        <SuccessAlert
          title="Cambiar de disposición no borra nada"
          description="Tus fotos, textos, productos y prácticas pasan a la nueva disposición. Puedes volver a la anterior cuando quieras."
          onClose={() => updateFlags({ dismissed: [...flags.dismissed, "plantilla-no-borra"] })}
        />
      )}

      <CreateSiteModal type={creating} onClose={closeCreate} />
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
        "flex flex-col gap-4 rounded-xl bg-white p-4 transition-[border-color,box-shadow] duration-300 ease-out hover:shadow-[0_8px_24px_-16px_rgb(43_44_43/0.25)]",
        active ? "border-2 border-rosa" : "border border-gris-300 hover:border-gris-500",
      )}
    >
      <SitePreview site={site} className="h-44" />
      <div className="flex flex-wrap items-center gap-2">
        <Icon name={kind.icon} className="size-5 text-gris-900" />
        <h2 className="text-lg font-semibold text-gris-900">{siteLabel(site)}</h2>
        <Tag icon={published ? "check" : true}>{published ? "Publicado" : "Borrador"}</Tag>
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

/** Incluido en el plan pero aún sin crear. */
function CreateCard({ kind, onCreate }: { kind: SiteKind; onCreate: () => void }) {
  return (
    <li className="flex flex-col gap-4 rounded-xl border border-dashed border-verde bg-white p-4">
      <button
        type="button"
        onClick={onCreate}
        className="group grid h-44 place-items-center rounded-lg bg-verde-claro text-verde transition-colors hover:bg-menta focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-verde"
      >
        <span className="flex flex-col items-center gap-2 text-sm font-semibold">
          <span className="grid size-12 place-items-center rounded-full border border-current transition-transform duration-300 group-hover:rotate-90">
            <Icon name="plus" className="size-5" />
          </span>
          Crear {kind.name.toLowerCase()}
        </span>
      </button>
      <div className="flex flex-wrap items-center gap-2">
        <Icon name={kind.icon} className="size-5 text-gris-900" />
        <h2 className="text-lg font-semibold text-gris-900">{kind.mine}</h2>
        <Tag icon={false}>Incluido en tu plan</Tag>
      </div>
      <p className="text-sm text-gris-700">{kind.description}</p>
      <Includes kind={kind} />
      <div className="mt-auto flex flex-wrap items-center gap-3">
        <Button icon="plus" onClick={onCreate}>
          Crear {kind.name.toLowerCase()}
        </Button>
      </div>
    </li>
  );
}

function LockedCard({ kind, saved, onUpgrade }: { kind: SiteKind; saved: boolean; onUpgrade: () => void }) {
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
      </div>
      <p className="text-sm text-gris-700">{kind.description}</p>
      <Includes kind={kind} />
      {saved && (
        <p className="flex items-start gap-2 rounded-lg bg-gris-150 px-3 py-2 text-xs text-gris-700">
          <Icon name="floppy-disk" className="mt-px size-3.5 shrink-0" />
          Tu borrador sigue guardado: vuelve tal como lo dejaste si mejoras tu plan.
        </p>
      )}
      <div className="mt-auto flex flex-wrap items-center gap-3">
        <Button variant="secundario" icon="rocket-launch" onClick={onUpgrade}>
          Mejorar a {plan.name}
        </Button>
      </div>
    </li>
  );
}
