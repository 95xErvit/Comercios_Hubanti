import type { Metadata } from "next";
import { PageTitle, PanelCard } from "@/components/panel/PanelUi";
import { ButtonLink } from "@/components/ui/Button";
import { Counter } from "@/components/ui/Counter";
import { Tag } from "@/components/ui/Tag";

export const metadata: Metadata = { title: "Guías" };

const GUIDES = [
  {
    title: "Fotos que venden",
    time: "3 min",
    steps: ["Usa luz natural, cerca de una ventana.", "Fondo claro y sin objetos que distraigan.", "Muestra el producto completo y un detalle."],
    href: "/admin/productos/nuevo",
    action: "Subir un producto",
  },
  {
    title: "Cuenta tu historia",
    time: "2 min",
    steps: ["Quién eres y desde cuándo.", "Por qué haces lo que haces.", "Qué te hace diferente."],
    href: "/admin/editor",
    action: "Editar mi historia",
  },
  {
    title: "Tu Huella verde",
    time: "2 min",
    steps: ["Marca solo las prácticas que de verdad aplicas.", "Cuéntalo con tus palabras.", "Guarda fotos de tu proceso para el sello verificado."],
    href: "/admin/editor?editar=practicas",
    action: "Revisar prácticas",
  },
];

/** Guías cortas para que el comercio saque el mejor provecho de su página. */
export default function GuidesPage() {
  return (
    <div className="flex  flex-col gap-6">
      <PageTitle breadcrumbs={[{ label: "Guías" }]} title="Guías" description="Consejos cortos para que tu página se vea bien y te lleguen más pedidos." />
      <ul className="entrada-escalonada grid grid-cols-3 items-start gap-6">
        {GUIDES.map((guide) => (
          <li key={guide.title}>
            <PanelCard title={guide.title} meta={<Tag icon={false}>{guide.time}</Tag>}>
              <ol className="flex flex-col gap-3">
                {guide.steps.map((step, index) => (
                  <li key={step} className="flex items-center gap-3 text-sm text-gris-700">
                    <Counter value={index + 1} filled={false} className="size-7 text-base" />
                    {step}
                  </li>
                ))}
              </ol>
              <ButtonLink href={guide.href} variant="terciario" className="self-start">
                {guide.action}
              </ButtonLink>
            </PanelCard>
          </li>
        ))}
      </ul>
    </div>
  );
}
