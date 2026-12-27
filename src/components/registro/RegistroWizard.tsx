"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { SuccessAlert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { ChipCheckbox, OptionCards, Toggle } from "@/components/ui/Choices";
import { Counter } from "@/components/ui/Counter";
import { SelectField, TextAreaField, TextField } from "@/components/ui/Field";
import {
  CATEGORIES,
  CREATION_GOALS,
  DOCUMENT_TYPES,
  PLANS,
  PRACTICE_GROUPS,
  PRACTICES,
  PRODUCT_RANGES,
  getPlan,
  planTrialLabel,
  type CreationGoal,
} from "@/lib/catalog";
import { cn } from "@/lib/cn";
import { ciudadesDe, DEPARTAMENTOS } from "@/lib/colombia";
import { formatPlanPrice } from "@/lib/format";
import {
  accountFromRegistro,
  initialRegistro,
  REGISTRO_STEPS,
  REVIEW_STEP,
  reviewSummaries,
  validateStep,
  type Errors,
  type RegistroData,
} from "@/lib/registro";
import { retraso } from "@/lib/motion";
import { saveAccount, saveFlags } from "@/lib/storage";
import type { PlanId } from "@/lib/types";

const REVIEW = REVIEW_STEP;
const LAST = REGISTRO_STEPS.length;

/** "Inicia tu registro": asistente de 6 pasos y revisión final. */
export function RegistroWizard({ initialPlan }: { initialPlan: PlanId }) {
  const router = useRouter();
  const [data, setData] = useState<RegistroData>(() => initialRegistro(initialPlan));
  const [step, setStep] = useState(1);
  /** Hacia dónde se mueve el asistente: define el lado por el que entra el paso. */
  const [direction, setDirection] = useState<"adelante" | "atras">("adelante");
  const [maxReached, setMaxReached] = useState(1);
  const [errors, setErrors] = useState<Errors>({});
  const [creating, setCreating] = useState(false);
  const [dismissed, setDismissed] = useState<string[]>([]);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);

  // Al cambiar de paso, el foco va al título del paso (lectores de pantalla y teclado).
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    headingRef.current?.focus();
  }, [step]);

  const update = <K extends keyof RegistroData>(key: K, value: RegistroData[K]) => {
    setData((current) => ({ ...current, [key]: value }));
    setErrors((current) => (current[key] ? { ...current, [key]: undefined } : current));
  };

  const goTo = (target: number) => {
    setErrors({});
    setDirection(target < step ? "atras" : "adelante");
    setStep(target);
    setMaxReached((current) => Math.max(current, target));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const next = () => {
    const found = validateStep(step, data);
    if (Object.values(found).some(Boolean)) {
      setErrors(found);
      return;
    }
    if (step === 1 && !data.correoAcceso) update("correoAcceso", data.correo);
    if (step === 1 && !data.titular) update("titular", data.nombre);
    goTo(step === LAST ? REVIEW : step + 1);
  };

  const back = () => {
    if (step === 1) router.push("/");
    else goTo(step === REVIEW ? LAST : step - 1);
  };

  const create = () => {
    setCreating(true);
    saveAccount(accountFromRegistro(data));
    saveFlags({ dismissed: [], practicesReviewed: false });
    router.push("/admin");
  };

  const dismiss = (id: string) => setDismissed((current) => [...current, id]);
  const isReview = step === REVIEW;
  const title = isReview ? "Revisa tu registro" : REGISTRO_STEPS[step - 1];

  return (
    <div className="mx-auto w-full max-w-[1612px] px-5 py-10 sm:px-10 md:py-14 xl:px-[120px]">
      <h1 className="font-titulo text-[28px] leading-tight font-semibold text-gris-900 sm:text-[34px]">Inicia tu registro</h1>

      <div className="mt-8 flex flex-col overflow-hidden rounded-xl bg-white lg:flex-row">
        {/* Pasos */}
        <aside aria-label="Pasos del registro" className="bg-gris-300 px-5 py-6 sm:px-8 lg:w-[380px] lg:shrink-0 lg:py-10">
          <p className="text-sm font-semibold text-gris-700">{isReview ? "Revisión final" : `Paso ${step} de ${LAST}`}</p>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/70 lg:hidden" aria-hidden="true">
            <div className="h-full rounded-full bg-verde transition-[width] duration-700 ease-out" style={{ width: `${(Math.min(step, LAST) / LAST) * 100}%` }} />
          </div>
          <ol className="mt-5 hidden flex-col gap-5 lg:flex">
            {REGISTRO_STEPS.map((name, index) => {
              const number = index + 1;
              const current = number === step;
              const done = number < step || (number <= maxReached && !current) || isReview;
              return (
                <li key={name} className="flex items-center gap-3" aria-current={current ? "step" : undefined}>
                  <Counter value={number} filled={current || done} />
                  <span
                    className={cn(
                      "flex-1 text-base",
                      current ? "font-semibold text-gris-900" : done ? "text-gris-900" : "text-gris-500",
                    )}
                  >
                    {name}
                  </span>
                  {done && !current && (
                    <button
                      type="button"
                      onClick={() => goTo(number)}
                      className="rounded text-xs font-semibold text-verde underline underline-offset-2 hover:no-underline focus-visible:outline-2 focus-visible:outline-verde"
                    >
                      Editar<span className="sr-only"> {name}</span>
                    </button>
                  )}
                </li>
              );
            })}
          </ol>
        </aside>

        {/* Formulario */}
        <form
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            if (isReview) create();
            else next();
          }}
          className="flex min-w-0 flex-1 flex-col gap-6 px-5 py-8 sm:px-12 sm:py-10"
        >
          <div key={`titulo-${step}`} className={cn("flex items-center gap-3", direction === "atras" ? "paso-atras" : "paso-adelante")}>
            {!isReview && <Counter value={step} />}
            <h2
              ref={headingRef}
              tabIndex={-1}
              className="font-titulo text-xl leading-tight font-medium text-gris-900 outline-none sm:text-[26px]"
            >
              {title}
            </h2>
          </div>

          <div
            key={step}
            className={cn("flex flex-col gap-6", direction === "atras" ? "paso-atras" : "paso-adelante")}
            style={retraso(90)}
          >
            {step === 1 && <StepBasic data={data} errors={errors} update={update} />}
            {step === 2 && (
              <StepLegal data={data} errors={errors} update={update} showAlert={!dismissed.includes("legal")} onDismiss={() => dismiss("legal")} />
            )}
            {step === 3 && <StepPractices data={data} update={update} />}
            {step === 4 && <StepGoal data={data} update={update} />}
            {step === 5 && <StepAccess data={data} errors={errors} update={update} />}
            {step === LAST && (
              <StepPlan data={data} update={update} showAlert={!dismissed.includes("plan")} onDismiss={() => dismiss("plan")} />
            )}
            {isReview && <StepReview data={data} onEdit={goTo} />}
          </div>

          <div className="flex flex-wrap justify-end gap-4">
            <Button variant="terciario" icon="arrow-left" onClick={back}>
              Volver
            </Button>
            
            <Button type="submit" disabled={creating} icon={step >= LAST ? "rocket-launch" : undefined}>
              {step >= LAST ? (creating ? "Creando tu página…" : "Crear mi página") : "Siguiente"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ---------- Pasos ---------- */

type Update = <K extends keyof RegistroData>(key: K, value: RegistroData[K]) => void;

interface StepProps {
  data: RegistroData;
  update: Update;
}

function Intro({ children }: { children: React.ReactNode }) {
  return <p className="text-base text-gris-700">{children}</p>;
}

function Grid({ children }: { children: React.ReactNode }) {
  return <div className="grid gap-x-6 gap-y-4 md:grid-cols-2">{children}</div>;
}

function StepBasic({ data, errors, update }: StepProps & { errors: Errors }) {
  return (
    <>
      <Intro>Cuéntanos lo esencial. Podrás editarlo después desde tu perfil.</Intro>
      <Grid>
        <TextField
          label="Nombre del emprendimiento"
          placeholder="Ej. Huerta La Esperanza"
          hint="Así aparecerá en tu página."
          value={data.nombre}
          error={errors.nombre}
          autoComplete="organization"
          onChange={(event) => update("nombre", event.target.value)}
        />
        <SelectField
          label="Categoría principal"
          placeholder="Selecciona una categoría"
          hint="Alimentos, artesanía, belleza, servicios…"
          value={data.categoria}
          error={errors.categoria}
          required
          options={CATEGORIES.map((category) => ({ value: category.id, label: category.name }))}
          onChange={(value) => update("categoria", value)}
        />
        <SelectField
          label="Departamento"
          placeholder="Selecciona tu departamento"
          hint="Dónde está tu negocio."
          value={data.departamento}
          error={errors.departamento}
          required
          searchable
          options={DEPARTAMENTOS.map((item) => ({ value: item.nombre, label: item.nombre }))}
          onChange={(value) => {
            if (value === data.departamento) return;
            update("departamento", value);
            // Bogotá D.C. es a la vez departamento y ciudad.
            const ciudades = ciudadesDe(value);
            update("ciudad", ciudades.length === 1 ? ciudades[0].nombre : "");
          }}
        />
        <SelectField
          label="Ciudad o municipio"
          placeholder={data.departamento ? "Selecciona tu ciudad" : "Primero elige el departamento"}
          hint="Para que te encuentren cerca."
          value={data.ciudad}
          error={errors.ciudad}
          required
          searchable
          disabled={!data.departamento}
          options={ciudadesDe(data.departamento).map((city) => ({ value: city.nombre, label: city.nombre }))}
          onChange={(value) => update("ciudad", value)}
        />
        <TextField
          label="WhatsApp de contacto"
          placeholder="+57 300 000 0000"
          hint="Aquí te llegarán los pedidos."
          type="tel"
          inputMode="tel"
          autoComplete="tel-national"
          value={data.whatsapp}
          error={errors.whatsapp}
          onChange={(event) => update("whatsapp", event.target.value)}
        />
        <TextField
          label="Correo electrónico"
          placeholder="nombre@correo.com"
          hint="Te enviaremos novedades de tu cuenta."
          type="email"
          autoComplete="email"
          value={data.correo}
          error={errors.correo}
          onChange={(event) => update("correo", event.target.value)}
        />
      </Grid>
    </>
  );
}

function StepLegal({
  data,
  errors,
  update,
  showAlert,
  onDismiss,
}: StepProps & { errors: Errors; showAlert: boolean; onDismiss: () => void }) {
  return (
    <>
      <Intro>Solo lo necesario para identificar tu negocio. No pedimos certificados para empezar.</Intro>
      <OptionCards
        legend="Tipo de persona"
        value={data.tipoPersona}
        onChange={(value) => update("tipoPersona", value)}
        options={[
          { value: "natural", title: "Persona natural", description: "Vendes a tu nombre con cédula." },
          { value: "empresa", title: "Empresa o asociación", description: "Tienes NIT, cooperativa o asociación." },
        ]}
      />
      <Grid>
        <SelectField
          label="Tipo de documento"
          hint="CC, CE o NIT"
          value={data.tipoDocumento}
          options={DOCUMENT_TYPES.map((type) => ({ value: type, label: type }))}
          onChange={(value) => update("tipoDocumento", value)}
        />
        <TextField
          label="Número de documento"
          placeholder="1.234.567.890"
          hint="Solo lo verá el equipo Hubanti."
          inputMode="numeric"
          value={data.numeroDocumento}
          error={errors.numeroDocumento}
          onChange={(event) => update("numeroDocumento", event.target.value)}
        />
        <TextField
          label="Nombre del titular"
          placeholder="Como aparece en el documento"
          hint="Para validar pagos en línea."
          autoComplete="name"
          value={data.titular}
          error={errors.titular}
          onChange={(event) => update("titular", event.target.value)}
        />
        <TextField
          label="RUT (opcional)"
          placeholder="Lo puedes subir después"
          hint="Necesario solo para facturar."
          value={data.rut}
          onChange={(event) => update("rut", event.target.value)}
        />
      </Grid>
      {showAlert && (
        <SuccessAlert
          title="Tus datos están protegidos"
          description="Usamos esta información solo para validar tu cuenta y tus pagos."
          onClose={onDismiss}
        />
      )}
    </>
  );
}

function StepPractices({ data, update }: StepProps) {
  const toggle = (id: string, checked: boolean) =>
    update("practicas", checked ? [...data.practicas, id] : data.practicas.filter((item) => item !== id));
  return (
    <>
      <Intro>
        Marca lo que ya haces. No necesitas certificados para empezar: tu página mostrará “Prácticas declaradas por el
        comercio”.
      </Intro>
      {PRACTICE_GROUPS.map((group) => (
        <fieldset key={group.id} className="flex flex-col gap-3">
          <legend className="mb-3 text-sm font-semibold text-gris-900">{group.name}</legend>
          <div className="flex flex-wrap gap-2.5">
            {PRACTICES.filter((practice) => practice.group === group.id).map((practice) => (
              <ChipCheckbox
                key={practice.id}
                label={practice.label}
                checked={data.practicas.includes(practice.id)}
                onChange={(checked) => toggle(practice.id, checked)}
              />
            ))}
          </div>
        </fieldset>
      ))}
      <TextAreaField
        label="Cuéntanos tu historia (opcional)"
        placeholder="Qué haces y por qué lo haces así"
        hint="Lo mostraremos en tu sección “Nuestra historia”."
        value={data.historia}
        onChange={(event) => update("historia", event.target.value)}
      />
    </>
  );
}

function StepGoal({ data, update }: StepProps) {
  return (
    <>
      <Intro>Esto nos ayuda a sugerirte el plan adecuado. Cada plan incluye sitios distintos: landing, web o tienda.</Intro>
      <OptionCards<CreationGoal>
        legend="Qué deseas crear"
        columns={3}
        value={data.objetivo}
        onChange={(value) => {
          update("objetivo", value);
          // Sugerimos el plan que incluye ese tipo de sitio; se puede cambiar en "Elige tu plan".
          update("plan", CREATION_GOALS.find((goal) => goal.id === value)?.plan ?? data.plan);
        }}
        options={CREATION_GOALS.map((goal) => ({ value: goal.id, title: goal.name, description: goal.description }))}
      />
      <p className="text-sm text-gris-700">
        Te sugerimos el plan <strong className="font-semibold text-gris-900">{getPlan(data.plan).name}</strong>. Lo puedes cambiar en el último paso.
      </p>
      <SelectField
        label="¿Cuántos productos o servicios ofreces?"
        hint="Así te recomendamos el plan."
        value={data.rangoProductos}
        options={PRODUCT_RANGES.map((range) => ({ value: range, label: range }))}
        onChange={(value) => update("rangoProductos", value)}
      />
    </>
  );
}

function StepAccess({ data, errors, update }: StepProps & { errors: Errors }) {
  return (
    <>
      <Intro>Crea tu acceso y acepta las condiciones para terminar.</Intro>
      <Grid>
        <TextField
          label="Correo de acceso"
          placeholder="nombre@correo.com"
          hint="Con este correo inicias sesión."
          type="email"
          autoComplete="email"
          value={data.correoAcceso}
          error={errors.correoAcceso}
          onChange={(event) => update("correoAcceso", event.target.value)}
        />
        <TextField
          label="Contraseña"
          placeholder="Mínimo 8 caracteres"
          hint="Usa letras y números."
          type="password"
          autoComplete="new-password"
          value={data.contrasenaAcceso}
          error={errors.contrasenaAcceso}
          onChange={(event) => update("contrasenaAcceso", event.target.value)}
        />
        <TextField
          label="Confirmar contraseña"
          placeholder="Repite tu contraseña"
          type="password"
          autoComplete="new-password"
          value={data.confirmarContrasena}
          error={errors.confirmarContrasena}
          onChange={(event) => update("confirmarContrasena", event.target.value)}
        />
        <TextField
          label="Código de verificación"
          placeholder="6 dígitos"
          hint="Te lo enviamos por correo o WhatsApp."
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          value={data.codigo}
          error={errors.codigo}
          onChange={(event) => update("codigo", event.target.value)}
        />
      </Grid>
      <div className="flex flex-col gap-5 pt-2">
        <Toggle label="Acepto términos y condiciones" checked={data.aceptaTerminos} onChange={(value) => update("aceptaTerminos", value)} />
        <Toggle label="Autorizo el tratamiento de mis datos" checked={data.autorizaDatos} onChange={(value) => update("autorizaDatos", value)} />
        <Toggle label="Declaro que mis prácticas son reales" checked={data.declaraPracticas} onChange={(value) => update("declaraPracticas", value)} />
        <Toggle label="Quiero recibir guías y novedades" checked={data.recibeNovedades} onChange={(value) => update("recibeNovedades", value)} />
        {errors.aceptaTerminos && (
          <p className="text-sm text-peligro" role="alert">
            {errors.aceptaTerminos}
          </p>
        )}
      </div>
    </>
  );
}

function StepPlan({ data, update, showAlert, onDismiss }: StepProps & { showAlert: boolean; onDismiss: () => void }) {
  return (
    <>
      <Intro>Semilla empieza con 3 meses gratis. Cambia de plan cuando quieras, sin comisión por venta.</Intro>
      <OptionCards<PlanId>
        legend="Plan"
        columns={3}
        value={data.plan}
        onChange={(value) => update("plan", value)}
        options={PLANS.map((plan) => {
          const price = `${formatPlanPrice(data.pagoAnual ? plan.yearly : plan.monthly)} COP/${data.pagoAnual ? "año" : "mes"}`;
          const trial = planTrialLabel(plan);
          return {
            value: plan.id,
            title: plan.name,
            extra: trial ? (
              <span className="flex flex-col">
                <span className="font-titulo text-xl font-medium text-gris-900">{trial}</span>
                <span className="text-xs text-gris-700">Luego {price}</span>
              </span>
            ) : (
              <span className="font-titulo text-xl font-medium text-gris-900">{price}</span>
            ),
            description: plan.summary,
          };
        })}
      />
      <Toggle label="Pago anual (2 meses gratis)" checked={data.pagoAnual} onChange={(value) => update("pagoAnual", value)} />
      {showAlert && (
        <SuccessAlert
          title="Tu página quedará lista en minutos"
          description={
            data.plan === "semilla"
              ? "Con Semilla no necesitas tarjeta: los primeros 3 meses son gratis y te avisamos antes del primer cobro."
              : "El primer cobro llega cuando publiques. Puedes cambiar de plan desde el panel."
          }
          onClose={onDismiss}
        />
      )}
    </>
  );
}

const REVIEW_TITLES = [
  "Información básica",
  "Información legal",
  "Enfoque y prácticas",
  "Qué deseas crear",
  "Acceso y condiciones",
  "Plan",
];

function StepReview({ data, onEdit }: { data: RegistroData; onEdit: (step: number) => void }) {
  const summaries = reviewSummaries(data);
  return (
    <>
      <Intro>Revisa tu información. Puedes editar cualquier paso antes de crear tu página.</Intro>
      <ol className="flex flex-col gap-5">
        {REVIEW_TITLES.map((title, index) => (
          <li key={title} className="flex items-center gap-3 rounded-lg bg-gris-100 px-4 py-3.5">
            <Counter value={index + 1} />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-gris-900">{title}</p>
              <p className="truncate text-xs text-gris-700">{summaries[index]}</p>
            </div>
            <button
              type="button"
              onClick={() => onEdit(index + 1)}
              className="group inline-flex h-[26px] shrink-0 items-center gap-1.5 rounded-md border border-verde bg-white pr-2 pl-3 text-xs font-medium text-verde transition-colors hover:bg-verde-claro focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-verde"
            >
              Editar<span className="sr-only"> {title}</span>
              <span aria-hidden="true" className="icono size-3 transition-transform group-hover:translate-x-0.5" style={{ maskImage: "url(/icons/arrow-right.svg)", WebkitMaskImage: "url(/icons/arrow-right.svg)" }} />
            </button>
          </li>
        ))}
      </ol>
    </>
  );
}
