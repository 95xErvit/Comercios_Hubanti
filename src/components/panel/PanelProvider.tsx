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
import { SAMPLE_SITE } from "@/data/sample-site";
import { siteReducer, type SiteAction } from "@/lib/reducer";
import { loadDraft, loadFlags, saveDraft, saveFlags, savePublished, type PanelFlags } from "@/lib/storage";
import type { Site } from "@/lib/types";

/**
 * Estado del panel del comercio: la página en borrador, compartida por el inicio,
 * el editor tipo muro, la carga de productos y la publicación.
 * Mientras no haya backend, el borrador se guarda solo en el navegador.
 */
interface PanelContextValue {
  site: Site;
  dispatch: (action: SiteAction) => void;
  /** Guarda el borrador ahora y avisa. */
  saveNow: () => void;
  publish: () => void;
  flags: PanelFlags;
  updateFlags: (patch: Partial<PanelFlags>) => void;
  toast: string | null;
  showToast: (message: string) => void;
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
    return (
      <div className="grid min-h-[60vh] place-items-center text-sm text-gris-700" role="status">
        Cargando tu panel…
      </div>
    );
  }
  return <LoadedPanel>{children}</LoadedPanel>;
}

function LoadedPanel({ children }: { children: ReactNode }) {
  const [site, dispatch] = useReducer(siteReducer, undefined, () => loadDraft() ?? SAMPLE_SITE);
  const [flags, setFlags] = useState<PanelFlags>(loadFlags);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<number | undefined>(undefined);

  // Guardado automático del borrador.
  useEffect(() => {
    const timer = window.setTimeout(() => saveDraft(site), 600);
    return () => window.clearTimeout(timer);
  }, [site]);

  const showToast = useCallback((message: string) => {
    window.clearTimeout(toastTimer.current);
    setToast(message);
    toastTimer.current = window.setTimeout(() => setToast(null), 3200);
  }, []);

  const saveNow = useCallback(() => {
    showToast(saveDraft(site) ? "Borrador guardado" : "No pudimos guardar en este navegador");
  }, [site, showToast]);

  const publish = useCallback(() => {
    const published: Site = { ...site, status: "publicado", updatedAt: new Date().toISOString().slice(0, 10) };
    dispatch({ type: "publicar" });
    saveDraft(published);
    savePublished(published);
  }, [site]);

  const updateFlags = useCallback((patch: Partial<PanelFlags>) => {
    setFlags((current) => {
      const next = { ...current, ...patch };
      saveFlags(next);
      return next;
    });
  }, []);

  const value = useMemo(
    () => ({ site, dispatch, saveNow, publish, flags, updateFlags, toast, showToast }),
    [site, saveNow, publish, flags, updateFlags, toast, showToast],
  );

  return (
    <PanelContext.Provider value={value}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center">
        {toast && (
          <p className="animar-entrada rounded-lg bg-gris-900 px-4 py-2.5 text-sm font-medium text-white shadow-lg">{toast}</p>
        )}
      </div>
    </PanelContext.Provider>
  );
}
