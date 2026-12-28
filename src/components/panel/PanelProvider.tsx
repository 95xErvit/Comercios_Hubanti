"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { sampleAccount } from "@/data/sample-site";
import { PanelSkeleton } from "./PanelSkeleton";
import { createSite } from "@/lib/account";
import { getPlan, PLANS } from "@/lib/catalog";
import { accountReducer, type SiteAction } from "@/lib/reducer";
import { loadAccount, loadFlags, saveAccount, saveFlags, savePublished, type PanelFlags } from "@/lib/storage";
import type { BillingCycle } from "@/lib/billing";
import type { Account, Owner, PlanId, Site, SiteType, TemplateId } from "@/lib/types";

/** Ventana "Cambia de plan": el plan que llega marcado y la forma de pago. */
export interface PlansDialog {
  target: PlanId | null;
  cycle: BillingCycle;
}

/**
 * Estado del panel del comercio: la cuenta (plan y sitios) y el sitio que se está editando,
 * compartidos por el inicio, "Mis sitios", el editor, la carga de productos y la publicación.
 * Mientras no haya backend, todo se guarda solo en el navegador.
 */
interface PanelContextValue {
  account: Account;
  /** Sitio activo: el que se edita en el editor, productos y publicar. */
  site: Site;
  dispatch: (action: SiteAction) => void;
  selectSite: (siteId: string) => void;
  /** Cambia el plan. No crea sitios: los que el plan ya no incluye quedan guardados y bloqueados. */
  changePlan: (plan: PlanId) => void;
  /** "Crea tu web completa": crea el sitio, lo deja activo y devuelve su id. */
  addSite: (type: SiteType, label: string, template: TemplateId) => string;
  /** Datos de "Mi perfil" y "Acceso y seguridad". */
  updateOwner: (patch: Partial<Owner>) => void;
  /** Abre "Cambia de plan, Obtén más beneficios." (único lugar para elegir plan y ciclo). */
  openPlans: (target?: PlanId | null, cycle?: BillingCycle) => void;
  closePlans: () => void;
  plansDialog: PlansDialog | null;
  /** Guarda el borrador ahora y avisa. */
  saveNow: () => void;
  publish: () => void;
  flags: PanelFlags;
  updateFlags: (patch: Partial<PanelFlags>) => void;
  toast: string | null;
  showToast: (message: string) => void;
}

/** ?demo=semilla|crece|florece carga la cuenta de ejemplo de ese plan (ver README). */
function initialAccount(): Account {
  const demo = new URLSearchParams(window.location.search).get("demo");
  const plan = PLANS.find((item) => item.id === demo);
  if (plan) {
    const account = sampleAccount(plan.id);
    saveAccount(account);
    saveFlags({ dismissed: [], practicesReviewed: false });
    return account;
  }
  return loadAccount() ?? sampleAccount("crece");
}

const PanelContext = createContext<PanelContextValue | null>(null);

export function usePanel(): PanelContextValue {
  const value = useContext(PanelContext);
  if (!value) throw new Error("usePanel debe usarse dentro de <PanelProvider>.");
  return value;
}

const subscribe = () => () => {};

/** true solo en el navegador, después de hidratar (el borrador vive en localStorage). */
export function useIsClient(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}

export function PanelProvider({ children }: { children: ReactNode }) {
  const isClient = useIsClient();
  if (!isClient) {
    return <PanelSkeleton />;
  }
  return <LoadedPanel>{children}</LoadedPanel>;
}

function LoadedPanel({ children }: { children: ReactNode }) {
  const [account, dispatchAccount] = useReducer(accountReducer, undefined, initialAccount);
  const [flags, setFlags] = useState<PanelFlags>(loadFlags);
  const [toast, setToast] = useState<string | null>(null);
  const [plansDialog, setPlansDialog] = useState<PlansDialog | null>(null);
  const toastTimer = useRef<number | undefined>(undefined);
  const site = account.sites.find((item) => item.id === account.activeSiteId) ?? account.sites[0];

  // Quita ?demo= de la dirección para que recargar no vuelva a reiniciar la cuenta.
  useEffect(() => {
    const url = new URL(window.location.href);
    if (!url.searchParams.has("demo")) return;
    url.searchParams.delete("demo");
    window.history.replaceState(window.history.state, "", url);
  }, []);

  const showToast = useCallback((message: string) => {
    window.clearTimeout(toastTimer.current);
    setToast(message);
    toastTimer.current = window.setTimeout(() => setToast(null), 3200);
  }, []);

  // Guardado automático. Si el navegador se queda sin espacio (muchas fotos), se avisa.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (!saveAccount(account)) showToast("Tu navegador se quedó sin espacio: los últimos cambios no se guardaron");
    }, 600);
    return () => window.clearTimeout(timer);
  }, [account, showToast]);

  const dispatch = useCallback((action: SiteAction) => dispatchAccount({ type: "sitio", action }), []);
  const selectSite = useCallback((siteId: string) => dispatchAccount({ type: "activar", siteId }), []);
  const changePlan = useCallback(
    (plan: PlanId) => dispatchAccount({ type: "plan", plan, allowed: getPlan(plan).sites }),
    [],
  );
  const addSite = useCallback(
    (type: SiteType, label: string, template: TemplateId) => {
      const created = createSite(account, type, label, template);
      dispatchAccount({ type: "crear-sitio", site: created });
      return created.id;
    },
    [account],
  );

  const updateOwner = useCallback((patch: Partial<Owner>) => dispatchAccount({ type: "dueno", patch }), []);
  const openPlans = useCallback(
    (target: PlanId | null = null, cycle: BillingCycle = "mensual") => setPlansDialog({ target, cycle }),
    [],
  );
  const closePlans = useCallback(() => setPlansDialog(null), []);

  const saveNow = useCallback(() => {
    showToast(saveAccount(account) ? "Borrador guardado" : "No pudimos guardar en este navegador");
  }, [account, showToast]);

  const publish = useCallback(() => {
    const published: Site = { ...site, status: "publicado", updatedAt: new Date().toISOString().slice(0, 10) };
    dispatch({ type: "publicar" });
    savePublished(published);
  }, [site, dispatch]);

  const updateFlags = useCallback((patch: Partial<PanelFlags>) => {
    setFlags((current) => {
      const next = { ...current, ...patch };
      saveFlags(next);
      return next;
    });
  }, []);

  const value = useMemo(
    () => ({
      account,
      site,
      dispatch,
      selectSite,
      changePlan,
      addSite,
      updateOwner,
      openPlans,
      closePlans,
      plansDialog,
      saveNow,
      publish,
      flags,
      updateFlags,
      toast,
      showToast,
    }),
    [account, site, dispatch, selectSite, changePlan, addSite, updateOwner, openPlans, closePlans, plansDialog, saveNow, publish, flags, updateFlags, toast, showToast],
  );

  return (
    <PanelContext.Provider value={value}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center">
        {toast && (
          <p key={toast} className="animar-toast flex items-center gap-2 rounded-full bg-gris-900 py-2.5 pr-5 pl-3 text-sm font-medium text-white shadow-lg">
            <span aria-hidden="true" className="grid size-5 place-items-center rounded-full bg-menta-fuerte text-[11px] text-gris-900">
              ✓
            </span>
            {toast}
          </p>
        )}
      </div>
    </PanelContext.Provider>
  );
}
