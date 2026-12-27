"use client";

import { usePanel } from "@/components/panel/PanelProvider";
import { PageTitle, PanelCard } from "@/components/panel/PanelUi";
import { SitePreview } from "@/components/panel/SitePreview";
import { SuccessAlert, WelcomeAlert } from "@/components/ui/Alert";
import { ButtonLink } from "@/components/ui/Button";
import { Counter } from "@/components/ui/Counter";
import { Icon, type IconName } from "@/components/ui/Icon";
import { Tag } from "@/components/ui/Tag";
import { getPlan } from "@/lib/catalog";
import { cn } from "@/lib/cn";
import { hasProducts, nextSteps, pageAddress, productLimit, productLimitLabel, sectionsForPage, siteName, homePage } from "@/lib/site";

/** Inicio del panel: bienvenida, métricas, próximos pasos y vista previa de la página. */
export default function PanelHomePage() {
  const { account, site, flags, updateFlags } = usePanel();
  const plan = getPlan(site.plan);
  const steps = nextSteps(site, flags.practicesReviewed);
  const published = site.status === "publicado";
  const showPracticesNotice = !flags.dismissed.includes("practicas-declaradas");

  const metrics: { title: string; icon: IconName; value: string; description: string; tag: string }[] = [
    { title: "Total de visitas", icon: "eyeglasses", value: "0", description: "Cuántas personas visitaron tu página", tag: "Aún sin datos" },
    { title: "Clics a WhatsApp", icon: "whatsapp-logo", value: "0", description: "Personas que te escribieron", tag: "Aún sin datos" },
    hasProducts(site)
      ? {
          title: "Productos en vitrina",
          icon: "storefront",
          value: productLimitLabel(site),
          description: productLimit(site) ? `Límite del plan ${plan.name}` : `Plan ${plan.name}: sin límite`,
          tag: plan.id === "florece" ? "Plan Florece" : "Mejora tu plan",
        }
      : {
          // La landing no tiene productos: se cuentan sus secciones.
          title: "Secciones de tu landing",
          icon: "squares-four",
          value: String(sectionsForPage(site, homePage(site)).filter((section) => section.visible).length),
          description: "Historia, prácticas y las que agregues",
          tag: plan.id === "semilla" ? "Productos en plan Crece" : `Plan ${plan.name}`,
        },
  ];
  // Florece: estadísticas avanzadas con los pedidos pagados en la tienda.
  if (plan.advanced) {
    metrics.push({
      title: "Pedidos en línea",
      icon: "shopping-cart",
      value: "0",
      description: "Compras pagadas en tu tienda",
      tag: "Estadísticas avanzadas",
    });
  }

  return (
    <div className="flex  flex-col gap-6">
      <PageTitle
        breadcrumbs={[{ label: "Resumen de tu página" }]}
        title="Inicio"
        actions={
          <>
            <ButtonLink href={`/${site.slug}`} variant="secundario" icon="eye" target="_blank">
              Ver {siteName(site).toLowerCase()}
            </ButtonLink>
            <ButtonLink href="/admin/sitios" icon="browsers">
              {account.sites.length > 1 ? "Mis sitios" : "Editar mi sitio"}
            </ButtonLink>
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

      <ul className={cn("entrada-escalonada grid gap-6", metrics.length > 3 ? "grid-cols-4" : "grid-cols-3")}>
        {metrics.map((metric) => (
          <li key={metric.title} className="flex flex-col gap-2 rounded-lg border border-gris-150 bg-gris-50 p-2 transition-[transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-[0_8px_24px_-14px_rgb(43_44_43/0.3)]">
            <h2 className="flex items-center gap-4 px-2 pt-1 text-base text-verde">
              <Icon name={metric.icon} className="size-6 text-gris-900" />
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

      <div className="entrada-escalonada grid grid-cols-2 items-stretch gap-6">
        <PanelCard title="Próximos pasos para publicar" className="h-full">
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

        <PanelCard title={siteName(site)} meta={<Tag>{published ? "Publicada" : "Borrador"}</Tag>} className="h-full">
          <SitePreview site={site} className="min-h-55 flex-1" />
          <a
            href={`/${site.slug}`}
            target="_blank"
            rel="noreferrer"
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
