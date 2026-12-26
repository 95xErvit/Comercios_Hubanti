"use client";

import { usePanel } from "@/components/panel/PanelProvider";
import { PageTitle, PanelCard } from "@/components/panel/PanelUi";
import { SitePreview } from "@/components/panel/SitePreview";
import { SuccessAlert, WelcomeAlert } from "@/components/ui/Alert";
import { ButtonLink } from "@/components/ui/Button";
import { Counter } from "@/components/ui/Counter";
import { Icon } from "@/components/ui/Icon";
import { Tag } from "@/components/ui/Tag";
import { getPlan } from "@/lib/catalog";
import { cn } from "@/lib/cn";
import { nextSteps, pageAddress, productLimitLabel } from "@/lib/site";

/** Inicio del panel: bienvenida, métricas, próximos pasos y vista previa de la página. */
export default function PanelHomePage() {
  const { site, flags, updateFlags } = usePanel();
  const plan = getPlan(site.plan);
  const steps = nextSteps(site, flags.practicesReviewed);
  const published = site.status === "publicado";
  const showPracticesNotice = !flags.dismissed.includes("practicas-declaradas");

  const metrics = [
    { title: "Total de visitas", value: "0", description: "Cuántas personas visitaron tu página", tag: "Aún sin datos" },
    { title: "Clics a WhatsApp", value: "0", description: "Personas que te escribieron", tag: "Aún sin datos" },
    {
      title: "Productos en vitrina",
      value: productLimitLabel(site),
      description: plan.productLimit ? `Límite del plan ${plan.name}` : `Plan ${plan.name}: sin límite`,
      tag: plan.id === "florece" ? "Plan Florece" : "Mejora tu plan",
    },
  ];

  return (
    <div className="flex max-w-[1305px] flex-col gap-6">
      <PageTitle
        title="Inicio"
        actions={
          <>
            <ButtonLink href={`/${site.slug}`} variant="secundario">
              Ver mi página
            </ButtonLink>
            <ButtonLink href="/admin/editor">Editar mi página</ButtonLink>
          </>
        }
      />

      <WelcomeAlert
        className="max-w-[700px]"
        title={
          published
            ? `¡Qué bueno verte, ${site.profile.name}! Tu página ya está publicada.`
            : `¡Qué bueno verte, ${site.profile.name}! Hoy tu página está en borrador.`
        }
        description={
          published
            ? "Sigue agregando productos y fotos: los cambios se ven al publicar de nuevo."
            : "Completa estos pasos para publicarla y empezar a recibir pedidos."
        }
      />

      <ul className="grid grid-cols-3 gap-6">
        {metrics.map((metric) => (
          <li key={metric.title} className="flex flex-col gap-2 rounded-lg border border-gris-150 bg-gris-50 p-2">
            <h2 className="flex items-center gap-4 px-2 pt-1 text-base text-verde">
              <Icon name="eyeglasses" className="size-6 text-gris-900" />
              {metric.title}
            </h2>
            <div className="flex flex-col gap-1.5 rounded-lg border border-gris-150 bg-white px-2 py-2.5">
              <p className="text-lg font-medium text-metrica">{metric.value}</p>
              <p className="text-sm text-gris-700">{metric.description}</p>
              <div className="flex items-center gap-1.5">
                <Tag>{metric.tag}</Tag>
                <span className="text-[10px] text-gris-500">vs El mes pasado</span>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <div className="grid grid-cols-2 items-start gap-6">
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

        <PanelCard title="Tu página" meta={<Tag>{published ? "Publicada" : "Borrador"}</Tag>}>
          <SitePreview site={site} className="h-[220px]" />
          <a
            href={`/${site.slug}`}
            className="self-start text-sm text-gris-700 underline-offset-4 hover:text-verde hover:underline"
          >
            {pageAddress(site)}
          </a>
        </PanelCard>
      </div>

      {showPracticesNotice && (
        <SuccessAlert
          title="Tus prácticas aparecen como “declaradas por el comercio”"
          description="Más adelante podrás subir certificados para obtener el sello verificado."
          onClose={() => updateFlags({ dismissed: [...flags.dismissed, "practicas-declaradas"] })}
        />
      )}
    </div>
  );
}
