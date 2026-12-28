import { deriveSite } from "@/data/sample-site";
import { getPlan } from "@/lib/catalog";
import { getLayout, legacyTemplateOf } from "@/lib/layouts";
import { slugify } from "@/lib/site";
import type { Account, LayoutId, Owner, Site, SiteType } from "@/lib/types";

/** Dueña de la cuenta; las cuentas guardadas sin perfil parten del WhatsApp de su sitio. */
export function ownerOf(account: Account): Owner {
  return (
    account.owner ?? {
      photo: "",
      firstName: "",
      lastName: "",
      nickname: "",
      birthDate: "",
      phone: account.sites[0]?.contact.whatsapp ?? "",
      email: "",
      loginEmail: "",
    }
  );
}

/**
 * Nombre de la dueña en el encabezado y el menú de la cuenta: su nombre corto o, si no tiene,
 * su primer nombre y su primer apellido. Sin nombre, el del negocio.
 */
export function ownerDisplayName(account: Account, fallback: string): string {
  const owner = ownerOf(account);
  const first = (value: string) => value.trim().split(/\s+/)[0] ?? "";
  return owner.nickname.trim() || [first(owner.firstName), first(owner.lastName)].filter(Boolean).join(" ") || fallback;
}

/** Dirección base del comercio (la de su landing): hubanti.co/<negocio>. */
export function baseSlug(account: Account): string {
  const landing = account.sites.find((site) => site.siteType === "landing");
  if (landing) return landing.slug;
  const first = account.sites[0];
  return slugify(first.profile.name) || first.slug.replace(/-(web|tienda)$/, "");
}

/** El plan de la cuenta incluye este tipo de sitio. */
export function planAllows(account: Account, type: SiteType): boolean {
  return getPlan(account.plan).sites.includes(type);
}

/**
 * Sitio nuevo ("Crea tu web completa"): toma el perfil, estilo, prácticas y productos
 * del sitio más completo de la cuenta (tienda, luego web, luego landing).
 */
export function createSite(account: Account, type: SiteType, label: string, layoutId: LayoutId): Site {
  const order: SiteType[] = ["tienda", "web", "landing"];
  const base = [...account.sites].sort((a, b) => order.indexOf(a.siteType) - order.indexOf(b.siteType))[0];
  const site = deriveSite(base, type, baseSlug(account));
  return {
    ...site,
    plan: account.plan,
    // Si la disposición no es de este tipo de sitio, se usa la que trae la derivación.
    ...(getLayout(layoutId).siteType === type ? { layoutId, template: legacyTemplateOf(layoutId) } : {}),
    label: label.trim() || undefined,
    updatedAt: new Date().toISOString().slice(0, 10),
  };
}
