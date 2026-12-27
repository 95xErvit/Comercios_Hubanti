"use client";

import { usePanel } from "@/components/panel/PanelProvider";
import { PageTitle } from "@/components/panel/PanelUi";
import { SuccessAlert, WelcomeAlert } from "@/components/ui/Alert";
import { ButtonLink } from "@/components/ui/Button";
import { Icon, type IconName } from "@/components/ui/Icon";
import { Tag } from "@/components/ui/Tag";
import { useState } from "react";
import { planAllows } from "@/lib/account";
import { getPlan, getSiteKind } from "@/lib/catalog";
import { cn } from "@/lib/cn";
import { hasProducts, productLimit, productLimitLabel, sectionsForPage, homePage, siteLabel } from "@/lib/site";

/**
 * Inicio del panel (2.1): bienvenida, métricas y aviso de prácticas.
 * Los próximos pasos y la vista previa de cada sitio están en Mis sitios.
 */
export default function PanelHomePage() {
  const { account, site: activeSite, flags, updateFlags } = usePanel();
  const plan = getPlan(account.plan);
  const published = activeSite.status === "publicado";
  const showPracticesNotice = !flags.dismissed.includes("practicas-declaradas");
  // Crece y Florece con más de un sitio creado: un filtro para ver las métricas de cada uno.
  const measurable = account.sites.filter((item) => planAllows(account, item.siteType));
  const [metricsSiteId, setMetricsSiteId] = useState(activeSite.id);
  const site = measurable.find((item) => item.id === metricsSiteId) ?? activeSite;
  const showFilter = plan.id !== "semilla" && measurable.length > 1;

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
  if (plan.advanced && site.siteType === "tienda") {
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
          <ButtonLink href="/admin/sitios" icon="pencil-simple">
            Editar mi página
          </ButtonLink>
        }
      />

      <WelcomeAlert
        className="max-w-[700px]"
        title={
          published
            ? `¡Qué bueno verte, ${activeSite.profile.name}! Tu página ya está publicada.`
            : `¡Qué bueno verte, ${activeSite.profile.name}! Hoy tu página está en borrador.`
        }
        description={
          published
            ? "Sigue agregando productos y fotos: los cambios se ven al publicar de nuevo."
            : "En Mis sitios ves los pasos que te faltan para publicarla y empezar a recibir pedidos."
        }
      />

      {showFilter && (
        <div className="flex flex-wrap items-center gap-3">
          <span id="metricas-de" className="text-sm font-semibold text-gris-900">
            Ver métricas de
          </span>
          <div role="radiogroup" aria-labelledby="metricas-de" className="flex gap-1 rounded-full bg-gris-150 p-1">
            {measurable.map((item) => {
              const active = item.id === site.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setMetricsSiteId(item.id)}
                  className={cn(
                    "animar-seleccion flex items-center gap-2 rounded-full px-4 py-1.5 text-sm transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-verde",
                    active ? "bg-gris-900 font-semibold text-white" : "text-gris-900 hover:bg-white/70",
                  )}
                >
                  <Icon name={getSiteKind(item.siteType).icon} className="size-4" />
                  {siteLabel(item)}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* La llave vuelve a animar las tarjetas al cambiar de sitio. */}
      <ul key={site.id} className={cn("entrada-escalonada grid gap-6", metrics.length > 3 ? "grid-cols-4" : "grid-cols-3")}>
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
