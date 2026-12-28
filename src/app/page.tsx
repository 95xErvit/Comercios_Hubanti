import type { Metadata } from "next";
import { PublicFooter } from "@/components/marketing/PublicFooter";
import { PublicHeader } from "@/components/marketing/PublicHeader";
import { ButtonLink } from "@/components/ui/Button";
import { retraso } from "@/lib/motion";
import { Counter } from "@/components/ui/Counter";
import { Tag } from "@/components/ui/Tag";
import { PLANS, planTrialLabel } from "@/lib/catalog";
import { cn } from "@/lib/cn";
import { formatPlanPrice } from "@/lib/format";

export const metadata: Metadata = {
  title: "Vende con Hubanti",
  description: "Crea tu página con 3 meses gratis, muestra tus productos y conecta con personas que compran pensando en su bienestar y en el del planeta.",
};

const steps = [
  { title: "Crea tu cuenta", text: "Regístrate con los datos básicos de tu negocio." },
  { title: "Cuéntanos tus prácticas", text: "Marca lo que haces por tu salud, tu comunidad y el ambiente." },
  { title: "Arma tu sitio", text: "Elige la disposición de tu landing, web o tienda y ponle tu marca." },
  { title: "Publica y vende", text: "Comparte tu página y recibe pedidos por WhatsApp o en línea." },
];

const planCta: Record<string, { label: string; variant: "principal" | "secundario" }> = {
  semilla: { label: "Empezar gratis", variant: "secundario" },
  crece: { label: "Elegir Crece", variant: "secundario" },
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
            <div className="flex min-w-0 flex-1 flex-col items-start gap-6">
              <h1 data-revelar="" style={retraso(100)} className="max-w-[620px] font-titulo text-[30px] leading-[1.15] font-semibold text-gris-900 sm:text-[40px] sm:leading-[1.2] xl:text-[44px]">
                Lleva tu emprendimiento consciente a internet
              </h1>

              <p data-revelar="" style={retraso(300)} className="max-w-[620px] text-[15px] font-semibold text-gris-700 sm:text-base">
                Crea tu página con 3 meses gratis, muestra tus productos y conecta con personas que compran pensando en su
                bienestar y en el del planeta.
              </p>

              <div data-revelar="" style={retraso(500)} className="flex flex-wrap gap-4">
                <ButtonLink href="/registro">Crear mi página</ButtonLink>

                <ButtonLink href="#planes" variant="secundario">
                  Ver planes
                </ButtonLink>
              </div>
              
              <p data-revelar="" style={retraso(650)} className="text-sm text-gris-500">Sin certificados para empezar · Sin comisión por venta</p>
            </div>

            <div
              role="img"
              aria-label="Imagen del emprendedor"
              data-revelar="derecha"
              style={retraso(350)}
              className="flex aspect-[620/400] w-full shrink-0 items-center justify-center rounded-lg bg-gris-300 lg:w-[min(620px,45%)]"
            >
              <span className="text-sm text-gris-700">Imagen del emprendedor</span>
            </div>
          </div>
        </section>

        {/* Cómo funciona */}
        <section aria-labelledby="como-funciona" className="bg-white">
          <div className={cn(container, "flex flex-col gap-10 py-14 md:py-20")}>
            <h2 id="como-funciona" data-revelar="" className="font-titulo text-[26px] leading-tight font-semibold text-gris-900 sm:text-[34px]">
              Así de fácil empiezas
            </h2>
            
            <ol className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
              {steps.map((step, index) => (
                <li key={step.title} data-revelar="" style={retraso(150 + index * 150)} className="flex flex-col items-start gap-3 rounded-lg bg-gris-100 p-6 hover:-translate-y-1">
                  <Counter value={index + 1} />
                  <h3 className="font-titulo text-xl font-semibold text-gris-900">{step.title}</h3>
                  <p className="text-[15px] text-gris-700">{step.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Planes */}
        <section id="planes" aria-labelledby="planes-titulo" className="scroll-mt-20 bg-gris-100">
          <div className={cn(container, "flex flex-col gap-10 py-14 md:py-20")}>
            <h2 id="planes-titulo" data-revelar="" className="font-titulo text-[26px] leading-tight font-semibold text-gris-900 sm:text-[34px]">
              Planes para crecer a tu ritmo
            </h2>

            <ul className="grid gap-6 lg:grid-cols-3">
              {PLANS.map((plan, index) => {
                const cta = planCta[plan.id];
                return (
                  <li
                    key={plan.id}
                    data-revelar=""
                    style={retraso(150 + index * 180)}
                    className="flex flex-col items-start gap-4 rounded-xl border border-gris-300 bg-white p-6 hover:-translate-y-1 sm:p-7 hover:shadow-[0_12px_32px_rgba(2,59,63,0.08)]"
                  >
                    <Tag>{plan.tag}</Tag>
                    
                    <h3 className="font-titulo text-[26px] font-medium text-gris-900 sm:text-[28px]">{plan.name}</h3>
                    
                    <p className="flex flex-col gap-0.5 font-titulo text-xl font-semibold text-gris-900 sm:text-2xl">
                      {formatPlanPrice(plan.monthly)} COP/mes
                      {planTrialLabel(plan) && (
                        <span className="font-sans text-sm font-normal text-gris-700">Los primeros {plan.freeMonths} meses son gratis</span>
                      )}
                    </p>
                    
                    <ul className="flex flex-1 flex-col gap-3 text-[15px] text-gris-700">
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

            <p data-revelar="" className="text-sm text-gris-500">
              0 % de comisión por venta en todos los planes. Precio anual:{" "}
              {PLANS.filter((plan) => !plan.freeMonths)
                .map((plan) => `${plan.name} ${formatPlanPrice(plan.yearly)}`)
                .join(" · ")}
              .
            </p>
          </div>
        </section>

        {/* CTA final */}
        <section className="bg-gris-900">
          <div className={cn(container, "flex flex-col items-start gap-8 py-12 md:flex-row md:items-center md:gap-10 md:py-16")}>
            <p data-revelar="izquierda" className="flex-1 font-titulo text-xl font-medium text-white sm:text-[28px] sm:leading-tight">
              ¿Listo para mostrarle al mundo lo que haces?
            </p>

            <div data-revelar="zoom" style={retraso(200)}>
              <ButtonLink href="/registro">Crear mi página</ButtonLink>
            </div>
          </div>
        </section>
      </main>
      <PublicFooter />
    </>
  );
}
