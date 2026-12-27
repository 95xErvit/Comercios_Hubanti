import type { Metadata } from "next";
import { Suspense } from "react";
import { Logo } from "@/components/brand/Logo";
import { ButtonLink } from "@/components/ui/Button";
import { ChangePlanModal } from "@/components/panel/ChangePlanModal";
import { PanelHeader, PanelSidebar } from "@/components/panel/PanelChrome";
import { PanelProvider } from "@/components/panel/PanelProvider";

export const metadata: Metadata = {
  title: { default: "Panel", template: "%s · Panel Hubanti" },
  robots: { index: false },
};

/** Panel del comercio. Pensado para portátil y pantallas grandes (desde 1024 px). */
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div className="flex min-h-screen flex-col items-start justify-center gap-6 bg-gris-100 px-6 py-12 lg:hidden">
        <Logo className="h-8" />
        <h1 className="font-titulo text-[28px] leading-tight font-semibold text-gris-900">Abre el panel desde un portátil</h1>
        <p className="text-base text-gris-700">
          Para editar tu página cómodamente necesitas una pantalla de al menos 1024 px. Tus clientes sí pueden ver tu
          página desde el celular.
        </p>
        <ButtonLink href="/" icon="arrow-left">Volver a Hubanti</ButtonLink>
      </div>

      <div className="hidden min-h-screen flex-col lg:flex">
        <PanelProvider>
          <PanelHeader />
          <div className="flex flex-1">
            <Suspense fallback={<div className="w-[200px] shrink-0 bg-white" />}>
              <PanelSidebar />
            </Suspense>
            <main className="min-w-0 flex-1 bg-gris-100 px-12 pt-10 pb-16">{children}</main>
          </div>
          <ChangePlanModal />
        </PanelProvider>
      </div>
    </>
  );
}
