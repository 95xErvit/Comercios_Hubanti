import { PLANS, planRank, type Plan } from "@/lib/catalog";
import type { PlanId } from "@/lib/types";

/**
 * Cambio de plan (5.2 a 5.5 del Figma). El cobro está simulado: falta la pasarela real.
 */

export type BillingCycle = "mensual" | "anual";

export function cycleFrom(value: string | null): BillingCycle {
  return value === "anual" ? "anual" : "mensual";
}

export function planPrice(plan: Plan, cycle: BillingCycle): number {
  return cycle === "anual" ? plan.yearly : plan.monthly;
}

/** "/mes" o "/año". */
export function cycleSuffix(cycle: BillingCycle): string {
  return cycle === "anual" ? "/año" : "/mes";
}

export function cycleName(cycle: BillingCycle): string {
  return cycle === "anual" ? "Anual" : "Mensual";
}

/** Subir de plan se cobra hoy; bajar no cobra nada hasta el próximo periodo. */
export function isUpgrade(from: PlanId, to: PlanId): boolean {
  return planRank(to) > planRank(from);
}

/** Siguiente plan, el que se recomienda al comercio (null si ya tiene el más alto). */
export function recommendedPlan(current: PlanId): Plan | null {
  return PLANS[planRank(current) + 1] ?? null;
}

const shortDate = new Intl.DateTimeFormat("es-CO", { day: "numeric", month: "short", year: "numeric" });

/** "26 dic 2026" (sin el punto de la abreviatura). */
export function formatShortDate(date: Date): string {
  return shortDate.format(date).replace(/\./g, "");
}

export function nextCharge(from: Date, cycle: BillingCycle): Date {
  const next = new Date(from);
  if (cycle === "anual") next.setFullYear(next.getFullYear() + 1);
  else next.setMonth(next.getMonth() + 1);
  return next;
}
