"use client";

import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { usePanel, type PlansDialog } from "@/components/panel/PanelProvider";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Modal } from "@/components/ui/Modal";
import { Tag } from "@/components/ui/Tag";
import { cycleSuffix, planPrice, recommendedPlan, type BillingCycle } from "@/lib/billing";
import { getPlan, PLANS, type Plan } from "@/lib/catalog";
import { cn } from "@/lib/cn";
import { formatPlanPrice } from "@/lib/format";
import type { PlanId } from "@/lib/types";

const CYCLES: { id: BillingCycle; label: string }[] = [
  { id: "mensual", label: "Mensual" },
  { id: "anual", label: "Anual · 2 meses gratis" },
];

/**
 * "Cambia de plan, Obtén más beneficios." Único lugar para elegir plan y forma de pago
 * (mensual o anual): se abre desde "Mejorar a…", "Ver planes", el menú de la cuenta y el
 * resumen del pago. "Continuar con…" lleva a "Confirma tu cambio de plan".
 * Se monta una vez en el layout del panel; el estado vive en PanelProvider (openPlans).
 */
export function ChangePlanModal() {
  const { plansDialog, closePlans } = usePanel();
  return (
    <Modal open={plansDialog !== null} onClose={closePlans} title="Cambia de plan, Obtén más beneficios." className="max-w-[980px]">
      {/* Se monta al abrir: cada vez parte del plan y la forma de pago con que se abrió. */}
      {plansDialog && <ChangePlanForm dialog={plansDialog} onClose={closePlans} />}
    </Modal>
  );
}

function ChangePlanForm({ dialog, onClose }: { dialog: PlansDialog; onClose: () => void }) {
  const router = useRouter();
  const { account } = usePanel();
  const current = getPlan(account.plan);
  const recommended = recommendedPlan(account.plan);
  const [cycle, setCycle] = useState<BillingCycle>(dialog.cycle);
  const [chosen, setChosen] = useState<PlanId>(
    () => (dialog.target && dialog.target !== current.id ? dialog.target : (recommended ?? PLANS.find((plan) => plan.id !== current.id) ?? current).id),
  );
  const name = useId();
  const chosenPlan = getPlan(chosen);

  const proceed = () => {
    onClose();
    router.push(`/admin/plan/pago?plan=${chosenPlan.id}&ciclo=${cycle}`);
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="-mt-2 flex flex-wrap items-center justify-between gap-4">
        <p className="max-w-[560px] text-sm text-gris-700">
          Tu plan {current.name} incluye {sitesSummary(current)}. Elige el plan que se ajuste a tu emprendimiento: puedes cambiarlo
          cuando quieras y sin comisión por venta.
        </p>
        <div role="radiogroup" aria-label="Forma de pago" className="flex rounded-full bg-gris-150 p-1">
          {CYCLES.map((option) => {
            const active = cycle === option.id;
            return (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setCycle(option.id)}
                className={cn(
                  "animar-seleccion rounded-full px-4 py-1.5 text-sm font-semibold transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-verde",
                  active ? "bg-gris-900 text-white" : "text-gris-900 hover:bg-white/70",
                )}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      <fieldset>
        <legend className="sr-only">Plan</legend>
        <div className="grid grid-cols-3 gap-4">
          {PLANS.map((plan) => {
            const isCurrent = plan.id === current.id;
            const selected = !isCurrent && chosen === plan.id;
            const tag = isCurrent
              ? "Tu plan actual"
              : plan.id === recommended?.id
                ? "Recomendado"
                : plan.id === "florece"
                  ? "Para crecer en grande"
                  : null;
            const body = (
              <>
                {tag &&
                  (isCurrent ? (
                    <span className="self-start rounded bg-gris-150 px-2 py-0.5 text-xs font-light text-gris-700">{tag}</span>
                  ) : (
                    <Tag icon={false} className="self-start">
                      {tag}
                    </Tag>
                  ))}
                <span className="flex items-start gap-2">
                  {!isCurrent && (
                    <span
                      aria-hidden="true"
                      className={cn("mt-2 grid size-3.5 shrink-0 place-items-center rounded-full border", selected ? "border-verde" : "border-gris-900")}
                    >
                      {selected && <span className="size-2 rounded-full bg-verde" />}
                    </span>
                  )}
                  <PlanPrice plan={plan} cycle={cycle} />
                </span>
                <PlanFeatures plan={plan} muted={isCurrent} />
              </>
            );
            if (isCurrent) {
              return (
                <div key={plan.id} className="flex flex-col gap-3 rounded-xl border border-gris-150 bg-gris-50 p-4 text-gris-500">
                  {body}
                </div>
              );
            }
            return (
              <label
                key={plan.id}
                className={cn(
                  "animar-seleccion flex flex-col gap-3 rounded-xl p-4 transition-colors duration-200",
                  "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-verde",
                  selected ? "border-2 border-verde bg-verde-claro" : "border border-gris-300 bg-white hover:border-gris-500",
                )}
              >
                <input type="radio" name={name} checked={selected} onChange={() => setChosen(plan.id)} className="sr-only" />
                {body}
              </label>
            );
          })}
        </div>
      </fieldset>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="flex max-w-[440px] items-start gap-2 text-xs text-gris-700">
          <Icon name="floppy-disk" className="mt-px size-3.5 shrink-0" />
          Al cambiar de plan no se borra nada. Si vuelves a un plan menor, tu web completa y tu tienda quedan guardadas como borrador.
        </p>
        <div className="flex gap-3">
          <Button variant="terciario" icon="x" onClick={onClose}>
            Ahora no
          </Button>
          <Button icon="arrow-right" onClick={proceed}>
            Continuar con {chosenPlan.name}
          </Button>
        </div>
      </div>
    </div>
  );
}

function sitesSummary(plan: Plan): string {
  if (plan.sites.length === 1) return "1 landing";
  if (plan.sites.length === 2) return "landing y web completa";
  return "landing, web completa y tienda";
}

function PlanPrice({ plan, cycle }: { plan: Plan; cycle: BillingCycle }) {
  const trial = plan.freeMonths > 0 && cycle === "mensual";
  return (
    <span className="flex flex-col gap-0.5">
      <span className="font-titulo text-[24px] leading-tight font-medium">{plan.name}</span>
      {/* La llave anima el precio al cambiar entre mensual y anual. */}
      <span key={cycle} className="animar-fundido text-base font-semibold">
        {formatPlanPrice(planPrice(plan, cycle))} COP{cycleSuffix(cycle)}
      </span>
      <span className="text-[11px] font-normal opacity-80">
        {trial ? `${plan.freeMonths} meses gratis de prueba` : cycle === "anual" ? "Facturado cada año" : "Facturado cada mes"}
      </span>
    </span>
  );
}

function PlanFeatures({ plan, muted }: { plan: Plan; muted?: boolean }) {
  return (
    <ul className="flex flex-col gap-1.5 text-xs">
      {plan.features.map((feature) => (
        <li key={feature} className={cn("flex items-start gap-1.5", muted ? "text-gris-500" : "text-gris-900")}>
          <Icon name="check" className={cn("mt-px size-3.5 shrink-0", muted ? "text-gris-500" : "text-verde")} />
          {feature}
        </li>
      ))}
      {plan.excluded.map((feature) => (
        <li key={feature} className="flex items-start gap-1.5 text-gris-500">
          <Icon name="x" className="mt-px size-3.5 shrink-0" />
          {feature}
          <span className="sr-only"> (no incluido)</span>
        </li>
      ))}
    </ul>
  );
}
