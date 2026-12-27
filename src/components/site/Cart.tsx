"use client";

import { useCallback, useMemo, useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { cn } from "@/lib/cn";
import { formatPrice, whatsappUrl } from "@/lib/format";
import type { Product, Site } from "@/lib/types";
import { siteButton, siteButtonOutline } from "./Wall";

/**
 * Carrito de la tienda (plan Florece). Vive solo en la pestaña del cliente.
 * El pago y el envío están simulados: falta conectar la pasarela y a Melonn.
 */
export function useCart(site: Site) {
  const [items, setItems] = useState<Record<string, number>>({});

  const lines = useMemo(
    () =>
      Object.entries(items)
        .map(([id, quantity]) => ({ product: site.products.find((product) => product.id === id), quantity }))
        .filter((line): line is { product: Product; quantity: number } => Boolean(line.product) && line.quantity > 0),
    [items, site.products],
  );

  const setQuantity = useCallback((id: string, quantity: number) => {
    setItems((current) => {
      const next = { ...current };
      if (quantity <= 0) delete next[id];
      else next[id] = quantity;
      return next;
    });
  }, []);

  const add = useCallback((id: string) => setItems((current) => ({ ...current, [id]: (current[id] ?? 0) + 1 })), []);
  const clear = useCallback(() => setItems({}), []);

  return {
    lines,
    add,
    setQuantity,
    clear,
    count: lines.reduce((sum, line) => sum + line.quantity, 0),
    total: lines.reduce((sum, line) => sum + line.quantity * line.product.price, 0),
  };
}

type Cart = ReturnType<typeof useCart>;

function Glyph({ name, className }: { name: string; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn("icono size-[1.1em]", className)}
      style={{ maskImage: `url(/icons/${name}.svg)`, WebkitMaskImage: `url(/icons/${name}.svg)` }}
    />
  );
}

export function CartButton({ count, onClick }: { count: number; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Carrito, ${count} ${count === 1 ? "producto" : "productos"}`}
      className="relative inline-flex shrink-0 items-center gap-[0.5em] rounded-site border border-site-border bg-site-surface px-[0.9em] py-[0.55em] text-[0.875em] font-semibold text-site-text transition-colors hover:bg-site-soft focus-visible:outline-2 focus-visible:outline-site-primary"
    >
      <Glyph name="shopping-cart" />
      <span className="hidden @xl:inline">Carrito</span>
      {count > 0 && (
        <span key={count} className="animar-toast grid min-w-[1.6em] place-items-center rounded-full bg-site-primary px-[0.4em] text-[0.8em] text-site-on-primary">
          {count}
        </span>
      )}
    </button>
  );
}

type Stage = "carrito" | "pago" | "listo";

export function CartDialog({ site, cart, open, onClose }: { site: Site; cart: Cart; open: boolean; onClose: () => void }) {
  const [stage, setStage] = useState<Stage>("carrito");
  const close = () => {
    onClose();
    if (stage === "listo") {
      cart.clear();
      setStage("carrito");
    } else setStage("carrito");
  };
  const { onlinePayments, melonn } = site.commerce;
  const order = cart.lines.map((line) => `${line.quantity} x ${line.product.name}`).join(", ");

  const titles: Record<Stage, string> = { carrito: "Tu carrito", pago: "Pago en línea", listo: "¡Pedido recibido!" };

  return (
    <Modal open={open} onClose={close} title={titles[stage]} className="max-w-[560px]">
      {stage === "carrito" && cart.lines.length === 0 && <p className="text-gris-700">Aún no has agregado productos.</p>}

      {stage === "carrito" && cart.lines.length > 0 && (
        <>
          <ul className="flex flex-col divide-y divide-gris-150">
            {cart.lines.map(({ product, quantity }) => (
              <li key={product.id} className="flex items-center gap-3 py-3">
                <div className="size-14 shrink-0 overflow-hidden rounded-md bg-site-soft">
                  {product.photos[0] && (
                    // eslint-disable-next-line @next/next/no-img-element -- imagen local del comercio (data URL)
                    <img src={product.photos[0]} alt="" className="size-full object-cover" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{product.name}</p>
                  <p className="text-xs text-gris-700">{formatPrice(product.price)} c/u</p>
                </div>
                <div role="group" aria-label={`Cantidad de ${product.name}`} className="flex items-center rounded-full border border-gris-300">
                  <button
                    type="button"
                    aria-label="Quitar uno"
                    onClick={() => cart.setQuantity(product.id, quantity - 1)}
                    className="grid size-8 place-items-center rounded-full hover:bg-gris-100 focus-visible:outline-2 focus-visible:outline-site-primary"
                  >
                    <Glyph name={quantity === 1 ? "trash" : "minus"} className="size-3.5" />
                  </button>
                  <span aria-live="polite" className="w-6 text-center text-sm font-semibold">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    aria-label="Agregar uno"
                    disabled={quantity >= product.stock}
                    onClick={() => cart.setQuantity(product.id, quantity + 1)}
                    className="grid size-8 place-items-center rounded-full hover:bg-gris-100 focus-visible:outline-2 focus-visible:outline-site-primary disabled:opacity-40"
                  >
                    <Glyph name="plus" className="size-3.5" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
          <div className="flex flex-col gap-1.5 rounded-lg bg-gris-100 px-4 py-3 text-sm">
            <p className="flex justify-between">
              <span className="text-gris-700">Subtotal</span>
              <span className="font-semibold">{formatPrice(cart.total)}</span>
            </p>
            <p className="flex items-start gap-2 text-xs text-gris-700">
              <Glyph name="truck" className="mt-px size-3.5 shrink-0" />
              {melonn ? "Envío con Melonn: el costo se calcula con tu dirección al pagar." : "El envío se coordina con la tienda por WhatsApp."}
            </p>
          </div>
          <div className="flex flex-wrap justify-end gap-3">
            {onlinePayments ? (
              <button type="button" onClick={() => setStage("pago")} className={siteButton}>
                <Glyph name="credit-card" />
                Pagar {formatPrice(cart.total)}
              </button>
            ) : (
              site.contact.whatsapp && (
                <a
                  href={whatsappUrl(site.contact.whatsapp, `${site.contact.autoMessage}: ${order}. Total ${formatPrice(cart.total)}`)}
                  target="_blank"
                  rel="noreferrer"
                  className={siteButton}
                >
                  <Glyph name="whatsapp-logo" />
                  Enviar pedido por WhatsApp
                </a>
              )
            )}
          </div>
        </>
      )}

      {stage === "pago" && (
        <>
          <p className="flex items-start gap-3 rounded-lg border border-gris-300 p-4 text-sm text-gris-700">
            <Glyph name="lock" className="mt-0.5 size-4 shrink-0 text-gris-900" />
            Aquí se abre la pasarela de pagos segura (tarjeta, PSE o billetera digital). Esta es una versión de prueba: no se
            hace ningún cobro.
          </p>
          <p className="flex justify-between text-sm">
            <span className="text-gris-700">{order}</span>
            <span className="shrink-0 pl-4 font-semibold">{formatPrice(cart.total)}</span>
          </p>
          <div className="flex flex-wrap justify-end gap-3">
            <button type="button" onClick={() => setStage("carrito")} className={siteButtonOutline}>
              <Glyph name="arrow-left" />
              Volver al carrito
            </button>
            <button type="button" onClick={() => setStage("listo")} className={siteButton}>
              <Glyph name="check" />
              Simular pago
            </button>
          </div>
        </>
      )}

      {stage === "listo" && (
        <>
          <p className="text-gris-700">
            {site.profile.name} recibió tu pedido.{" "}
            {melonn ? "Melonn te avisará cuando salga para tu dirección." : "Te escribirán por WhatsApp para coordinar la entrega."}
          </p>
          <div className="flex justify-end">
            <button type="button" onClick={close} className={siteButton}>
              <Glyph name="check" />
              Listo
            </button>
          </div>
        </>
      )}
    </Modal>
  );
}
