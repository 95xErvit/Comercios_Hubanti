import type { Metadata } from "next";
import { PublicFooter } from "@/components/marketing/PublicFooter";
import { PublicHeader } from "@/components/marketing/PublicHeader";

export const metadata: Metadata = { title: "Términos y condiciones" };

const SECTIONS = [
  {
    title: "1. Qué es Hubanti",
    body: "Hubanti es una plataforma para que comercios sostenibles creen su página web sin conocimientos técnicos y la compartan con sus clientes.",
  },
  {
    title: "2. Tu cuenta",
    body: "Eres responsable de la información que registras y de mantener segura tu contraseña. Los datos de tu negocio deben ser reales y estar actualizados.",
  },
  {
    title: "3. Prácticas declaradas",
    body: "Las prácticas que marcas aparecen como “declaradas por el comercio”. Hubanti no las verifica en esta etapa; más adelante podrás subir certificados para obtener un sello verificado.",
  },
  {
    title: "4. Contenido de tu página",
    body: "Las fotos, textos y productos que publicas son tuyos. Nos das permiso para mostrarlos en tu página y en los espacios de Hubanti donde se promocionan los comercios.",
  },
  {
    title: "5. Planes y pagos",
    body: "Puedes empezar con el plan gratuito y cambiar de plan cuando quieras. Los precios de los planes pagos se informan antes de confirmar.",
  },
  {
    title: "6. Datos personales",
    body: "Tratamos tus datos según la ley colombiana de protección de datos personales (Ley 1581 de 2012) y solo para prestarte el servicio.",
  },
];

export default function TermsPage() {
  return (
    <>
      <PublicHeader />
      <main className="mx-auto flex max-w-[1612px] flex-col gap-8 px-5 py-16 sm:px-10 xl:px-[120px]">
        <h1 className="font-titulo text-[28px] leading-tight sm:text-[34px] font-semibold text-gris-900">Términos y condiciones</h1>
        <p className="max-w-[760px] text-base text-gris-700">
          Versión de prueba del MVP. El texto legal definitivo lo revisará el equipo jurídico antes del lanzamiento.
        </p>
        <div className="flex max-w-[760px] flex-col gap-6">
          {SECTIONS.map((section) => (
            <section key={section.title} className="flex flex-col gap-2">
              <h2 className="font-titulo text-2xl font-semibold text-gris-900">{section.title}</h2>
              <p className="text-base leading-relaxed text-gris-700">{section.body}</p>
            </section>
          ))}
        </div>
      </main>
      <PublicFooter />
    </>
  );
}
