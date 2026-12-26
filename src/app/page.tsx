import type { Metadata } from "next";
import { PublicFooter } from "@/components/marketing/PublicFooter";
import { PublicHeader } from "@/components/marketing/PublicHeader";
import { ButtonLink } from "@/components/ui/Button";
import { Counter } from "@/components/ui/Counter";
import { Tag } from "@/components/ui/Tag";
import { PLANS } from "@/lib/catalog";
import { cn } from "@/lib/cn";
import { formatPlanPrice } from "@/lib/format";

export const metadata: Metadata = {
  title: "Vende con Hubanti",
  description:
    "Crea tu página gratis, muestra tus productos y conecta con personas que compran pensando en su bienestar y en el del planeta.",
};

const steps = [
  { title: "Crea tu cuenta", text: "Regístrate con los datos básicos de tu negocio." },
  { title: "Cuéntanos tus prácticas", text: "Marca lo que haces por tu salud, tu comunidad y el ambiente." },
  { title: "Elige tu plantilla", text: "Escoge una plantilla base y personalízala con tu marca." },
  { title: "Publica y vende", text: "Comparte tu página y recibe pedidos por WhatsApp o en línea." },
];

const planCta: Record<string, { label: string; variant: "principal" | "secundario" }> = {
  semilla: { label: "Empezar gratis", variant: "secundario" },
  crece: { label: "Elegir Crece", variant: "principal" },
  florece: { label: "Elegir Florece", variant: "secundario" },
};

const container = "mx-auto w-full max-w-[1612px] px-5 sm:px-10 xl:px-[120px]";

/** 01 · Vende con Hubanti (landing del comercio). */
export default function LandingPage() {
  return (
    <>
      <PublicHeader />
      <main>
        {/* Hero */}
        <section className="bg-gris-100">
          <div className={cn(container, "flex flex-col gap-10 py-14 md:py-24 lg:flex-row lg:items-center lg:gap-16")}>
            <div className="animar-entrada flex min-w-0 flex-1 flex-col items-start gap-6">
              <h1 className="max-w-[620px] font-titulo text-[34px] leading-[1.15] font-semibold text-gris-900 sm:text-5xl sm:leading-[1.2]">
                Lleva tu emprendimiento consciente a internet
              </h1>
              <p className="max-w-[620px] text-base font-semibold text-gris-700 sm:text-lg">
                Crea tu página gratis, muestra tus productos y conecta con personas que compran pensando en su
                bienestar y en el del planeta.
              </p>
              <div className="flex flex-wrap gap-4">
                <ButtonLink href="/registro">Crear mi página gratis</ButtonLink>
                <ButtonLink href="#planes" variant="secundario">
                  Ver planes
                </ButtonLink>
              </div>
              <p className="text-sm text-gris-500">Sin certificados para empezar · Sin comisión por venta</p>
            </div>
            <div
              role="img"
              aria-label="Imagen del emprendedor"
              className="flex aspect-[620/400] w-full shrink-0 items-center justify-center rounded-lg bg-gris-300 lg:w-[min(620px,45%)]"
            >
              <span className="text-sm text-gris-700">Imagen del emprendedor</span>
            </div>
          </div>
        </section>

        {/* Cómo funciona */}
        <section aria-labelledby="como-funciona" className="bg-white">
          <div className={cn(container, "flex flex-col gap-10 py-14 md:py-20")}>
            <h2 id="como-funciona" className="font-titulo text-[32px] leading-tight font-semibold text-gris-900 sm:text-[40px]">
              Así de fácil empiezas
            </h2>
            <ol className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
              {steps.map((step, index) => (
                <li key={step.title} className="flex flex-col items-start gap-3 rounded-lg bg-gris-100 p-6">
                  <Counter value={index + 1} />
                  <h3 className="font-titulo text-2xl font-semibold text-gris-900">{step.title}</h3>
                  <p className="text-base text-gris-700">{step.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Planes */}
        <section id="planes" aria-labelledby="planes-titulo" className="scroll-mt-4 bg-gris-100">
          <div className={cn(container, "flex flex-col gap-10 py-14 md:py-20")}>
            <h2 id="planes-titulo" className="font-titulo text-[32px] leading-tight font-semibold text-gris-900 sm:text-[40px]">
              Planes para crecer a tu ritmo
            </h2>
            <ul className="grid gap-6 lg:grid-cols-3">
              {PLANS.map((plan) => {
                const cta = planCta[plan.id];
                return (
                  <li
                    key={plan.id}
                    className="flex flex-col items-start gap-4 rounded-xl border border-gris-300 bg-white p-8 transition-shadow duration-200 hover:shadow-[0_12px_32px_rgba(2,59,63,0.08)]"
                  >
                    <Tag>{plan.tag}</Tag>
                    <h3 className="font-titulo text-[32px] font-medium text-gris-900">{plan.name}</h3>
                    <p className="font-titulo text-2xl font-semibold text-gris-900">
                      {plan.monthly === 0 ? "Gratis" : `${formatPlanPrice(plan.monthly)} COP/mes`}
                    </p>
                    <ul className="flex flex-col gap-4 text-base text-gris-700">
                      {plan.features.map((feature) => (
                        <li key={feature}>
                          <span aria-hidden="true">✓&nbsp;&nbsp;</span>
                          {feature}
                        </li>
                      ))}
                    </ul>
                    <ButtonLink href={`/registro?plan=${plan.id}`} variant={cta.variant}>
                      {cta.label}
                    </ButtonLink>
                  </li>
                );
              })}
            </ul>
            <p className="text-sm text-gris-500">
              0 % de comisión por venta en todos los planes. Precio anual: Crece {formatPlanPrice(299000)} · Florece{" "}
              {formatPlanPrice(599000)}.
            </p>
          </div>
        </section>

        {/* CTA final */}
        <section className="bg-gris-900">
          <div className={cn(container, "flex flex-col items-start gap-8 py-12 md:flex-row md:items-center md:gap-10 md:py-16")}>
            <p className="flex-1 font-titulo text-2xl font-medium text-white sm:text-[32px] sm:leading-tight">
              ¿Listo para mostrarle al mundo lo que haces?
            </p>
            <ButtonLink href="/registro">Crear mi página gratis</ButtonLink>
          </div>
        </section>
      </main>
      <PublicFooter />
    </>
  );
}
