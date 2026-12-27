"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState, type FormEvent } from "react";
import { PageTitle, PanelCard } from "@/components/panel/PanelUi";
import { usePanel } from "@/components/panel/PanelProvider";
import { Button, ButtonLink } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import { OptionCards } from "@/components/ui/Choices";
import { SelectField, TextField } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";
import {
  cycleFrom,
  cycleName,
  cycleSuffix,
  formatShortDate,
  isUpgrade,
  nextCharge,
  planPrice,
  type BillingCycle,
} from "@/lib/billing";
import { getPlan, PLANS, PSE_BANKS, type Plan } from "@/lib/catalog";
import { formatPlanPrice } from "@/lib/format";
import type { PlanId } from "@/lib/types";

/**
 * 5.3 "Confirma tu cambio de plan", 5.4 "Procesando pago" y 5.5 "Plan activado".
 * ?plan=crece|florece|semilla&ciclo=mensual|anual. El cobro es simulado: no se cobra nada.
 */
export default function PaymentPage() {
  return (
    <Suspense>
      <PaymentWithParams />
    </Suspense>
  );
}

function PaymentWithParams() {
  const params = useSearchParams();
  const { openPlans } = usePanel();
  const plan = PLANS.find((item) => item.id === params.get("plan"));
  const cycle = cycleFrom(params.get("ciclo"));
  if (!plan) {
    return (
      <div className="flex flex-col items-start gap-4">
        <PageTitle title="Elige un plan" description="No encontramos el plan que buscas." />
        <Button icon="rocket-launch" onClick={() => openPlans(null, cycle)}>
          Ver planes
        </Button>
      </div>
    );
  }
  // La llave reinicia el pago si se elige otro plan; el ciclo se cambia sin perder lo escrito.
  return <Payment key={plan.id} plan={plan} cycle={cycle} />;
}

type Stage = "datos" | "procesando" | "listo";
type Method = "tarjeta" | "pse" | "nequi";

/** Cuánto dura "Procesando pago" (el Figma pide 2 s). */
const PROCESSING_MS = 2000;

function Payment({ plan, cycle }: { plan: Plan; cycle: BillingCycle }) {
  const { account, changePlan, showToast } = usePanel();
  // El plan de origen se fija al entrar: después del pago la cuenta ya tiene el plan nuevo.
  const [from] = useState<PlanId>(account.plan);
  const [stage, setStage] = useState<Stage>(account.plan === plan.id ? "listo" : "datos");
  const current = getPlan(from);
  const upgrade = isUpgrade(from, plan.id);

  useEffect(() => {
    if (stage !== "procesando") return;
    const timer = window.setTimeout(() => {
      changePlan(plan.id);
      setStage("listo");
    }, PROCESSING_MS);
    return () => window.clearTimeout(timer);
  }, [stage, changePlan, plan.id]);

  if (stage === "procesando") return <Processing plan={plan} />;
  if (stage === "listo") return <Activated plan={plan} upgrade={from !== plan.id ? upgrade : true} />;

  const confirmDowngrade = () => {
    changePlan(plan.id);
    showToast(`Tu plan cambió a ${plan.name}`);
    setStage("listo");
  };

  return (
    <div className="flex flex-col gap-6">
      <PageTitle
        breadcrumbs={[
          { label: "Editor de web", href: "/admin/sitios" },
          { label: "Mis sitios", href: "/admin/sitios" },
          { label: "Resumen y pago" },
        ]}
        title="Confirma tu cambio de plan"
      />
      <div className="grid grid-cols-[minmax(0,1fr)_380px] items-start gap-6">
        {upgrade ? (
          <PaymentForm onPay={() => setStage("procesando")} />
        ) : (
          <PanelCard title="No tienes que pagar nada hoy" className="p-8">
            <p className="text-sm text-gris-700">
              El plan {plan.name} empieza hoy y el nuevo valor se cobra en tu próxima fecha de pago. Los sitios que {plan.name} no
              incluye no se borran: quedan guardados como borrador y vuelven si mejoras tu plan.
            </p>
          </PanelCard>
        )}
        <Summary
          current={current}
          plan={plan}
          cycle={cycle}
          upgrade={upgrade}
          action={
            upgrade ? (
              <Button type="submit" form="pago-plan" icon="lock" className="w-full">
                Pagar {formatPlanPrice(planPrice(plan, cycle))}
              </Button>
            ) : (
              <Button icon="check" className="w-full" onClick={confirmDowngrade}>
                Confirmar cambio a {plan.name}
              </Button>
            )
          }
        />
      </div>
    </div>
  );
}

const METHODS: { value: Method; title: string }[] = [
  { value: "tarjeta", title: "Tarjeta" },
  { value: "pse", title: "PSE" },
  { value: "nequi", title: "Nequi" },
];

type Errors = Partial<Record<"card" | "holder" | "expiry" | "cvv" | "bank" | "phone", string>>;

function PaymentForm({ onPay }: { onPay: () => void }) {
  const [method, setMethod] = useState<Method>("tarjeta");
  const [card, setCard] = useState({ number: "", holder: "", expiry: "", cvv: "" });
  const [bank, setBank] = useState("");
  const [phone, setPhone] = useState("");
  const [errors, setErrors] = useState<Errors>({});

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const next: Errors = {};
    if (method === "tarjeta") {
      if (card.number.replace(/\D/g, "").length < 15) next.card = "Escribe los 16 números de tu tarjeta.";
      if (!card.holder.trim()) next.holder = "Escribe el nombre como aparece en la tarjeta.";
      if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(card.expiry)) next.expiry = "Usa el formato MM/AA.";
      if (!/^\d{3,4}$/.test(card.cvv)) next.cvv = "Son 3 dígitos (4 en American Express).";
    }
    if (method === "pse" && !bank) next.bank = "Elige tu banco.";
    if (method === "nequi" && phone.replace(/\D/g, "").length !== 10) next.phone = "Escribe tu celular de 10 dígitos.";
    setErrors(next);
    if (Object.keys(next).length === 0) onPay();
  };

  return (
    <PanelCard title="¿Cómo quieres pagar?" className="p-8">
      <form id="pago-plan" noValidate onSubmit={submit} className="flex flex-col gap-5">
        <OptionCards legend="Medio de pago" columns={3} options={METHODS} value={method} onChange={setMethod} />
        {method === "tarjeta" && (
          <div key="tarjeta" className="animar-entrada grid grid-cols-2 gap-x-4 gap-y-5">
            <TextField
              className="col-span-2"
              label="Número de tarjeta"
              icon="credit-card"
              inputMode="numeric"
              autoComplete="cc-number"
              placeholder="0000 0000 0000 0000"
              value={card.number}
              error={errors.card}
              onChange={(event) =>
                setCard({ ...card, number: event.target.value.replace(/\D/g, "").slice(0, 16).replace(/(\d{4})(?=\d)/g, "$1 ") })
              }
            />
            <TextField
              className="col-span-2"
              label="Nombre en la tarjeta"
              autoComplete="cc-name"
              placeholder="Como aparece en la tarjeta"
              value={card.holder}
              error={errors.holder}
              onChange={(event) => setCard({ ...card, holder: event.target.value })}
            />
            <TextField
              label="Vencimiento"
              icon="clock"
              inputMode="numeric"
              autoComplete="cc-exp"
              placeholder="MM/AA"
              value={card.expiry}
              error={errors.expiry}
              onChange={(event) => {
                const digits = event.target.value.replace(/\D/g, "").slice(0, 4);
                setCard({ ...card, expiry: digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits });
              }}
            />
            <TextField
              label="CVV"
              icon="lock"
              inputMode="numeric"
              autoComplete="cc-csc"
              placeholder="123"
              value={card.cvv}
              error={errors.cvv}
              hint={errors.cvv ? undefined : "3 dígitos al respaldo"}
              onChange={(event) => setCard({ ...card, cvv: event.target.value.replace(/\D/g, "").slice(0, 4) })}
            />
          </div>
        )}
        {method === "pse" && (
          <div key="pse" className="animar-entrada">
            <SelectField
              label="Tu banco"
              placeholder="Elige tu banco"
              value={bank}
              error={errors.bank}
              onChange={setBank}
              options={PSE_BANKS.map((name) => ({ value: name, label: name }))}
              hint="Te llevamos a la página de tu banco para aprobar el pago."
            />
          </div>
        )}
        {method === "nequi" && (
          <div key="nequi" className="animar-entrada">
            <TextField
              label="Celular registrado en Nequi"
              icon="device-mobile"
              inputMode="tel"
              placeholder="300 000 0000"
              value={phone}
              error={errors.phone}
              hint={errors.phone ? undefined : "Te llega una notificación para aprobar el pago."}
              onChange={(event) => setPhone(event.target.value)}
            />
          </div>
        )}
        <p className="flex items-center gap-2 text-xs text-gris-700">
          <Icon name="lock" className="size-3.5" />
          Pago seguro. No guardamos los datos de tu tarjeta. Esta versión es de prueba: no se hace ningún cobro.
        </p>
      </form>
    </PanelCard>
  );
}

function Summary({
  current,
  plan,
  cycle,
  upgrade,
  action,
}: {
  current: Plan;
  plan: Plan;
  cycle: BillingCycle;
  upgrade: boolean;
  action: React.ReactNode;
}) {
  const router = useRouter();
  const { openPlans } = usePanel();
  const today = new Date();
  const price = planPrice(plan, cycle);
  const rows = [
    {
      label: "Plan actual",
      value: `${current.name} · ${formatPlanPrice(current.monthly)}/mes${current.freeMonths > 0 ? " (en prueba)" : ""}`,
    },
    { label: "Nuevo plan", value: `${plan.name} · ${formatPlanPrice(price)}${cycleSuffix(cycle)}` },
    { label: "Empieza", value: `Hoy, ${formatShortDate(today)}` },
    { label: "Próximo cobro", value: formatShortDate(nextCharge(today, cycle)) },
  ];
  const activates = plan.features.filter((feature) => !current.features.includes(feature)).slice(0, 3);
  return (
    <PanelCard title="Resumen" className="sticky top-6 gap-4 p-6">
      <CycleSwitch
        plan={plan}
        cycle={cycle}
        onChange={(next) => router.replace(`/admin/plan/pago?plan=${plan.id}&ciclo=${next}`, { scroll: false })}
      />
      <dl className="flex flex-col gap-2.5 text-sm">
        {rows.map((row) => (
          <div key={row.label} className="flex justify-between gap-4">
            <dt className="text-gris-700">{row.label}</dt>
            <dd className="text-right text-gris-900">{row.value}</dd>
          </div>
        ))}
        <div className="mt-1 flex justify-between gap-4 border-t border-gris-150 pt-3 text-base">
          <dt className="font-semibold text-gris-900">Total hoy</dt>
          <dd className="font-semibold text-gris-900">{upgrade ? `${formatPlanPrice(price)} COP` : "$0 COP"}</dd>
        </div>
      </dl>
      {!upgrade && (
        <p className="-mt-2 text-xs text-gris-700">
          Desde el próximo cobro pagas {formatPlanPrice(price)} COP{cycleSuffix(cycle)}.
        </p>
      )}
      {upgrade && activates.length > 0 && (
        <div className="flex flex-col gap-2">
          <p className="text-sm font-semibold text-gris-900">Lo que se activa</p>
          <ul className="flex flex-col gap-1.5 text-sm text-gris-700">
            {activates.map((feature) => (
              <li key={feature} className="flex items-start gap-2">
                <Icon name="check" className="mt-0.5 size-3.5 shrink-0 text-verde" />
                {feature}
              </li>
            ))}
          </ul>
        </div>
      )}
      {action}
      <button
        type="button"
        onClick={() => openPlans(plan.id, cycle)}
        className="self-start text-sm font-semibold text-verde underline underline-offset-4 hover:no-underline"
      >
        Cambiar de plan
      </button>
    </PanelCard>
  );
}

/** Forma de pago en el resumen: mensual o anual, con el precio de cada una. */
function CycleSwitch({ plan, cycle, onChange }: { plan: Plan; cycle: BillingCycle; onChange: (cycle: BillingCycle) => void }) {
  const options: BillingCycle[] = ["mensual", "anual"];
  return (
    <div role="radiogroup" aria-label="Forma de pago" className="grid grid-cols-2 gap-2">
      {options.map((option) => {
        const active = option === cycle;
        return (
          <button
            key={option}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(option)}
            className={cn(
              "animar-seleccion flex flex-col items-start gap-0.5 rounded-lg px-3 py-2.5 text-left transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-verde",
              active ? "border-2 border-verde bg-verde-claro" : "border border-gris-300 bg-white hover:border-gris-500",
            )}
          >
            <span className="flex items-center gap-1.5 text-sm font-semibold text-gris-900">
              {cycleName(option)}
              {option === "anual" && <span className="rounded bg-menta px-1.5 py-px text-[10px] font-normal text-verde">2 meses gratis</span>}
            </span>
            <span className="text-xs text-gris-700">
              {formatPlanPrice(planPrice(plan, option))} COP{cycleSuffix(option)}
            </span>
          </button>
        );
      })}
    </div>
  );
}

/** 5.4: pasa solo a "Plan activado" a los 2 segundos. */
function Processing({ plan }: { plan: Plan }) {
  return (
    <div className="flex flex-col gap-6">
      <PageTitle title="Procesando tu pago" />
      <PanelCard className="mx-auto w-full max-w-[560px] items-center gap-4 p-10 text-center">
        <span
          aria-hidden="true"
          className="size-14 animate-spin rounded-full border-4 border-gris-150 border-t-verde motion-reduce:animate-none"
        />
        <p role="status" className="font-titulo text-xl font-medium text-gris-900">
          Estamos activando tu plan {plan.name}…
        </p>
        <p className="text-sm text-gris-700">Esto toma unos segundos. No cierres esta ventana.</p>
      </PanelCard>
    </div>
  );
}

/** 5.5 / 5.5F: el plan quedó activo; desde aquí se crea la web o la tienda. */
function Activated({ plan, upgrade }: { plan: Plan; upgrade: boolean }) {
  const { account } = usePanel();
  // Lo que el plan permite crear y aún no existe: web (Crece) o tienda (Florece).
  const toCreate = plan.sites.filter((type) => !account.sites.some((site) => site.siteType === type)).pop();
  const createLabel = toCreate === "tienda" ? "Crear tienda en línea" : "Crear mi web completa";
  return (
    <div className="flex flex-col gap-6">
      <PageTitle title={upgrade ? `¡Listo, ya tienes plan ${plan.name}!` : `Tu plan ahora es ${plan.name}`} />
      <PanelCard className="animar-entrada mx-auto w-full max-w-[640px] items-center gap-5 p-10 text-center">
        <span aria-hidden="true" className="grid size-16 place-items-center rounded-full bg-menta text-verde">
          <Icon name="check" className="size-8" />
        </span>
        <h2 className="font-titulo text-[26px] leading-tight font-medium text-gris-900">Tu plan {plan.name} está activo</h2>
        <p className="text-sm text-gris-700">
          {upgrade
            ? `Te enviamos el comprobante a tu correo. ${toCreate ? (toCreate === "tienda" ? "Ya puedes crear tu tienda en línea." : "Ya puedes crear tu web completa.") : "Ya tienes todo lo que incluye tu plan."}`
            : "Tus sitios que este plan no incluye quedaron guardados como borrador."}
        </p>
        <ul className="flex w-full flex-col gap-2 rounded-lg bg-gris-100 px-5 py-4 text-left text-sm text-gris-900">
          {plan.features.slice(0, 4).map((feature) => (
            <li key={feature} className="flex items-start gap-2">
              <Icon name="check" className="mt-0.5 size-3.5 shrink-0 text-verde" />
              {feature}
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap justify-center gap-3">
          <ButtonLink href="/admin/sitios" variant={toCreate ? "terciario" : "principal"} icon="browsers">
            Ir a Mis sitios
          </ButtonLink>
          {toCreate && (
            <ButtonLink href={`/admin/sitios?crear=${toCreate}`} icon="plus">
              {createLabel}
            </ButtonLink>
          )}
        </div>
      </PanelCard>
    </div>
  );
}
