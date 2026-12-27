import { deriveSite } from "@/data/sample-site";
import { getPlan } from "@/lib/catalog";
import { slugify } from "@/lib/site";
import type { Account, PlanId, Site } from "@/lib/types";

/** Dirección base del comercio (la de su landing): hubanti.co/<negocio>. */
export function baseSlug(account: Account): string {
  const landing = account.sites.find((site) => site.siteType === "landing");
  if (landing) return landing.slug;
  const first = account.sites[0];
  return slugify(first.profile.name) || first.slug.replace(/-(web|tienda)$/, "");
}

/**
 * Sitios de la cuenta con otro plan: conserva los que el plan sigue permitiendo y crea los que faltan
 * a partir del sitio más completo (mismo perfil, estilo, prácticas y productos).
 */
export function sitesForPlan(account: Account, plan: PlanId): Site[] {
  const allowed = getPlan(plan).sites;
  const base = [...account.sites].sort((a, b) => allowed.indexOf(b.siteType) - allowed.indexOf(a.siteType))[0];
  const slug = baseSlug(account);
  return allowed.map((type) => {
    const existing = account.sites.find((site) => site.siteType === type);
    return { ...(existing ?? deriveSite(base, type, slug)), plan };
  });
}
