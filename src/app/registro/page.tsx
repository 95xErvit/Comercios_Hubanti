import type { Metadata } from "next";
import { PublicHeader } from "@/components/marketing/PublicHeader";
import { RegistroWizard } from "@/components/registro/RegistroWizard";
import type { PlanId } from "@/lib/types";

export const metadata: Metadata = {
  title: "Inicia tu registro",
  description: "Crea la página de tu emprendimiento consciente en 7 pasos.",
};

const PLAN_IDS: PlanId[] = ["semilla", "crece", "florece"];

export default async function RegistroPage({ searchParams }: { searchParams: Promise<{ plan?: string }> }) {
  const { plan } = await searchParams;
  const initialPlan = PLAN_IDS.includes(plan as PlanId) ? (plan as PlanId) : "semilla";

  return (
    <>
      <PublicHeader />
      <main>
        <RegistroWizard initialPlan={initialPlan} />
      </main>
    </>
  );
}
