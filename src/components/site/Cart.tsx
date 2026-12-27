"use client";

import { useCallback, useId, useMemo, useState, type FormEvent } from "react";
import { Modal } from "@/components/ui/Modal";
import { PAYMENT_METHODS } from "@/lib/catalog";
import { cn } from "@/lib/cn";
import { formatPrice, whatsappUrl } from "@/lib/format";
import { shippingFor } from "@/lib/site";
import type { PaymentMethod, Product, Site } from "@/lib/types";
import { siteButton, siteButtonOutline } from "./Wall";

/**
 * Carrito de la tienda (plan Florece). Vive solo en la pestaña del cliente.
 * El pago y el envío están simulados: falta conectar la pasarela y a Melonn.
 */
export function useCart(site: Site) {
  const [items, setItems] = useState<Record<string, number>>({});
  const { maxUnits } = site.commerce;

  const lines = useMemo(
    () =>
      Object.entries(items)
        .map(([id, quantity]) => ({ product: site.products.find((product) => product.id === id), quantity }))
        .filter((line): line is { product: Product; quantity: number } => Boolean(line.product) && line.quantity > 0),
    [items, site.products],
  );

  /** Lo máximo que se puede pedir de un producto: el inventario y el tope por pedido. */
  const maxFor = useCallback((product: Product) => Math.max(0, Math.min(product.stock, maxUnits || product.stock)), [maxUnits]);

  const setQuantity = useCallback((id: string, quantity: number) => {
    setItems((current) => {
      const next = { ...current };
      if (quantity <= 0) delete next[id];
      else next[id] = quantity;
      return next;
    });
  }, []);

  const add = useCallback(
    (product: Product) =>
      setItems((current) => ({ ...current, [product.id]: Math.min((current[product.id] ?? 0) + 1, maxFor(product)) })),
    [maxFor],
  );
  const clear = useCallback(() => setItems({}), []);
  const subtotal = lines.reduce((sum, line) => sum + line.quantity * line.product.price, 0);
  const shipping = shippingFor(site.commerce, subtotal);

  return {
    lines,
    add,
    setQuantity,
    clear,
    maxFor,
    has: (id: string) => (items[id] ?? 0) > 0,
    count: lines.reduce((sum, line) => sum + line.quantity, 0),
    subtotal,
    shipping,
    total: subtotal + shipping,
  };
}

type Cart = ReturnType<typeof useCart>;

/** Medios que el cliente puede usar: los en línea solo si la tienda recibe pagos en línea. */
function availableMethods(site: Site) {
  const { paymentMethods, onlinePayments } = site.commerce;
  return PAYMENT_METHODS.filter((method) => paymentMethods.includes(method.id) && (onlinePayments || !method.online));
}

export function Glyph({ name, className }: { name: string; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn("icono size-[1.1em]", className)}
      style={{ maskImage: `url(/icons/${name}.svg)`, WebkitMaskImage: `url(/icons/${name}.svg)` }}
    />
  );
}

/** "Carrito (2)" del menú de la tienda. */
export function CartButton({ count, onClick }: { count: number; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Carrito, ${count} ${count === 1 ? "producto" : "productos"}`}
      className="relative inline-flex shrink-0 items-center gap-[0.5em] rounded-full bg-site-text px-[1em] py-[0.55em] text-[0.875em] font-semibold text-site-background transition-[filter,transform] hover:-translate-y-px hover:brightness-125 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-site-primary"
    >
      <Glyph name="shopping-cart" />
      <span className="hidden @xl:inline">Carrito</span>
      <span key={count} className={cn(count > 0 && "animar-toast")}>
        ({count})
      </span>
    </button>
  );
}

type Stage = "carrito" | "pago" | "listo";

export function CartDialog({ site, cart, open, onClose }: { site: Site; cart: Cart; open: boolean; onClose: () => void }) {
  const [stage, setStage] = useState<Stage>("carrito");
  const close = () => {
    onClose();
    if (stage === "listo") cart.clear();
    setStage("carrito");
  };
  const { commerce } = site;
  const order = cart.lines.map((line) => `${line.quantity} x ${line.product.name}`).join(", ");
  const belowMinimum = commerce.minOrder > 0 && cart.subtotal < commerce.minOrder;
  // Sin medios de pago activos, el pedido se envía por WhatsApp.
  const payOnline = availableMethods(site).length > 0;

  if (stage === "pago") {
    return (
      <Modal open={open} onClose={close} title="Finaliza tu compra" className="max-w-[900px]">
        <Checkout site={site} cart={cart} onBack={() => setStage("carrito")} onPaid={() => setStage("listo")} />
      </Modal>
    );
  }

  if (stage === "listo") {
    return (
      <Modal open={open} onClose={close} title="¡Pedido recibido!" className="max-w-[520px]">
        <p className="text-gris-700">
          {site.profile.name} recibió tu pedido por {formatPrice(cart.total)}.{" "}
          {commerce.melonn ? "Melonn te avisará cuando salga para tu dirección." : "Te avisaremos cuando salga para tu dirección."}
        </p>
        <div className="flex justify-end">
          <button type="button" onClick={close} className={siteButton}>
            <Glyph name="check" />
            Listo
          </button>
        </div>
      </Modal>
    );
  }

  return (
    <Modal open={open} onClose={close} title="Tu carrito" placement="right">
      {cart.lines.length === 0 ? (
        <p className="text-gris-700">Aún no has agregado productos.</p>
      ) : (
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
                  <p className="text-xs text-gris-700">{formatPrice(product.price)}</p>
                </div>
                <div role="group" aria-label={`Cantidad de ${product.name}`} className="flex items-center rounded-full bg-gris-100">
                  <button
                    type="button"
                    aria-label={quantity === 1 ? `Quitar ${product.name}` : "Quitar uno"}
                    onClick={() => cart.setQuantity(product.id, quantity - 1)}
                    className="grid size-8 place-items-center rounded-full hover:bg-gris-150 focus-visible:outline-2 focus-visible:outline-site-primary"
                  >
                    <Glyph name={quantity === 1 ? "trash" : "minus"} className="size-3.5" />
                  </button>
                  <span aria-live="polite" className="w-6 text-center text-sm font-semibold">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    aria-label="Agregar uno"
                    disabled={quantity >= cart.maxFor(product)}
                    onClick={() => cart.setQuantity(product.id, quantity + 1)}
                    className="grid size-8 place-items-center rounded-full hover:bg-gris-150 focus-visible:outline-2 focus-visible:outline-site-primary disabled:opacity-40"
                  >
                    <Glyph name="plus" className="size-3.5" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
          <Totals cart={cart} />
          {commerce.freeShippingFrom > 0 && cart.shipping > 0 && (
            <p className="-mt-2 flex items-start gap-2 text-xs text-gris-700">
              <Glyph name="truck" className="mt-px size-3.5 shrink-0" />
              Te faltan {formatPrice(commerce.freeShippingFrom - cart.subtotal)} para el envío gratis.
            </p>
          )}
          {belowMinimum && (
            <p role="status" className="-mt-2 rounded-lg bg-gris-100 px-3 py-2 text-xs text-gris-900">
              El pedido mínimo es de {formatPrice(commerce.minOrder)}.
            </p>
          )}
          <div className="flex flex-col gap-3">
            {payOnline ? (
              <button type="button" disabled={belowMinimum} onClick={() => setStage("pago")} className={cn(siteButton, "w-full disabled:opacity-50")}>
                <Glyph name="arrow-right" />
                Ir a pagar
              </button>
            ) : (
              site.contact.whatsapp && (
                <a
                  href={whatsappUrl(site.contact.whatsapp, `${site.contact.autoMessage}: ${order}. Total ${formatPrice(cart.total)}`)}
                  target="_blank"
                  rel="noreferrer"
                  aria-disabled={belowMinimum}
                  className={cn(siteButton, "w-full", belowMinimum && "pointer-events-none opacity-50")}
                >
                  <Glyph name="whatsapp-logo" />
                  Enviar pedido por WhatsApp
                </a>
              )
            )}
            <button type="button" onClick={close} className="self-start text-sm font-semibold text-site-primary underline underline-offset-4 hover:no-underline">
              Seguir comprando
            </button>
          </div>
        </>
      )}
    </Modal>
  );
}

function Totals({ cart }: { cart: Cart }) {
  return (
    <dl className="flex flex-col gap-1.5 border-t border-gris-150 pt-3 text-sm">
      <div className="flex justify-between">
        <dt className="text-gris-700">Subtotal</dt>
        <dd>{formatPrice(cart.subtotal)}</dd>
      </div>
      <div className="flex justify-between">
        <dt className="text-gris-700">Envío</dt>
        <dd>{cart.shipping === 0 ? "Gratis" : formatPrice(cart.shipping)}</dd>
      </div>
      <div className="flex justify-between text-base font-semibold">
        <dt>Total</dt>
        <dd>{formatPrice(cart.total)}</dd>
      </div>
    </dl>
  );
}

const fieldClass =
  "h-11 w-full rounded-lg border border-gris-300 bg-gris-100 px-3 text-sm text-gris-900 outline-none transition-colors placeholder:text-marcador focus:border-site-primary focus:bg-white aria-[invalid=true]:border-peligro";

/** 6.4 "Finaliza tu compra": datos de entrega, medio de pago y resumen del pedido. */
function Checkout({ site, cart, onBack, onPaid }: { site: Site; cart: Cart; onBack: () => void; onPaid: () => void }) {
  const methods = availableMethods(site);
  const [method, setMethod] = useState<PaymentMethod>(methods[0]?.id ?? "tarjeta");
  const [form, setForm] = useState({ name: "", phone: "", address: "", city: site.profile.city });
  const [errors, setErrors] = useState<Partial<Record<keyof typeof form, string>>>({});
  const id = useId();

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const next: typeof errors = {};
    if (!form.name.trim()) next.name = "Escribe tu nombre.";
    if (form.phone.replace(/\D/g, "").length !== 10) next.phone = "Escribe un celular de 10 dígitos.";
    if (!form.address.trim()) next.address = "Escribe la dirección de entrega.";
    if (!form.city.trim()) next.city = "Escribe la ciudad.";
    setErrors(next);
    if (Object.keys(next).length === 0) onPaid();
  };

  const field = (key: keyof typeof form, label: string, placeholder: string, extra?: { inputMode?: "tel"; autoComplete?: string }) => (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={`${id}-${key}`} className="text-sm text-gris-700">
        {label}
      </label>
      <input
        id={`${id}-${key}`}
        value={form[key]}
        placeholder={placeholder}
        aria-invalid={Boolean(errors[key])}
        aria-describedby={errors[key] ? `${id}-${key}-error` : undefined}
        onChange={(event) => setForm({ ...form, [key]: event.target.value })}
        className={fieldClass}
        {...extra}
      />
      {errors[key] && (
        <p id={`${id}-${key}-error`} className="text-xs text-peligro">
          {errors[key]}
        </p>
      )}
    </div>
  );

  return (
    <form noValidate onSubmit={submit} className="grid gap-6 md:grid-cols-[minmax(0,1fr)_300px]">
      <div className="flex flex-col gap-5">
        <fieldset className="flex flex-col gap-4">
          <legend className="mb-4 text-base font-semibold">Datos de entrega</legend>
          <div className="grid gap-4 sm:grid-cols-2">
            {field("name", "Nombre completo", "Tu nombre", { autoComplete: "name" })}
            {field("phone", "Celular", "300 000 0000", { inputMode: "tel", autoComplete: "tel" })}
            {field("address", "Dirección", "Calle, número, barrio", { autoComplete: "street-address" })}
            {field("city", "Ciudad", "Bogotá", { autoComplete: "address-level2" })}
          </div>
        </fieldset>
        <fieldset>
          <legend className="mb-3 text-base font-semibold">Método de pago</legend>
          <div className="grid gap-3 sm:grid-cols-3">
            {methods.map((option) => {
              const selected = method === option.id;
              return (
                <label
                  key={option.id}
                  className={cn(
                    "flex cursor-pointer items-center gap-2 rounded-lg px-4 py-3 text-sm font-semibold transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-site-primary",
                    selected ? "border-2 border-site-primary bg-site-soft" : "border border-gris-300 bg-white hover:border-gris-500",
                  )}
                >
                  <input type="radio" name={`${id}-metodo`} checked={selected} onChange={() => setMethod(option.id)} className="sr-only" />
                  <span aria-hidden="true" className={cn("size-2.5 rounded-full", selected ? "bg-site-primary" : "border border-gris-900")} />
                  {option.name}
                </label>
              );
            })}
          </div>
          <p className="mt-3 flex items-start gap-2 text-xs text-gris-700">
            <Glyph name="lock" className="mt-px size-3.5 shrink-0" />
            {method === "contraentrega"
              ? "Pagas cuando recibas tu pedido."
              : "Pago seguro con la pasarela de Hubanti. Esta es una versión de prueba: no se hace ningún cobro."}
          </p>
        </fieldset>
      </div>
      <aside aria-label="Tu pedido" className="flex flex-col gap-4 self-start rounded-xl border border-gris-300 p-5">
        <h3 className="font-titulo text-xl font-medium">Tu pedido</h3>
        <ul className="flex flex-col gap-1.5 text-sm">
          {cart.lines.map(({ product, quantity }) => (
            <li key={product.id} className="flex justify-between gap-3">
              <span className="text-gris-700">
                {product.name} x{quantity}
              </span>
              <span>{formatPrice(product.price * quantity)}</span>
            </li>
          ))}
        </ul>
        <Totals cart={cart} />
        <button type="submit" className={cn(siteButton, "w-full")}>
          <Glyph name={method === "contraentrega" ? "check" : "lock"} />
          {method === "contraentrega" ? "Confirmar pedido" : `Pagar ${formatPrice(cart.total)}`}
        </button>
        <button type="button" onClick={onBack} className={cn(siteButtonOutline, "w-full")}>
          <Glyph name="arrow-left" />
          Volver al carrito
        </button>
      </aside>
    </form>
  );
}
