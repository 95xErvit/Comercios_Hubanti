"use client";

import { useState } from "react";
import { usePanel } from "@/components/panel/PanelProvider";
import { Button } from "@/components/ui/Button";
import { ChipCheckbox, OptionCards, Toggle } from "@/components/ui/Choices";
import { TextField } from "@/components/ui/Field";
import { Modal } from "@/components/ui/Modal";
import { PAYMENT_METHODS } from "@/lib/catalog";
import type { CommerceSettings, PaymentMethod } from "@/lib/types";

/**
 * 6.2 "Configurar ventas" (tienda, plan Florece): carrito, botón de WhatsApp, medios de pago y envíos.
 * El cobro y los envíos están simulados en el front.
 */
export function SalesSettingsModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Modal open={open} onClose={onClose} title="Configurar ventas" description="Decide cómo te compran tus clientes." className="max-w-[720px]">
      {open && <SalesForm onClose={onClose} />}
    </Modal>
  );
}

/** "$ 20.000" → 20000 */
const toNumber = (value: string) => Number(value.replace(/\D/g, "")) || 0;
const toMoney = (value: number) => (value ? new Intl.NumberFormat("es-CO").format(value) : "");

function SalesForm({ onClose }: { onClose: () => void }) {
  const { site, dispatch, showToast } = usePanel();
  const [draft, setDraft] = useState<CommerceSettings>(site.commerce);
  const [error, setError] = useState<string | undefined>();
  const set = (patch: Partial<CommerceSettings>) => setDraft((current) => ({ ...current, ...patch }));

  const toggleMethod = (id: PaymentMethod, checked: boolean) =>
    set({ paymentMethods: checked ? [...draft.paymentMethods, id] : draft.paymentMethods.filter((method) => method !== id) });

  return (
    <form
      className="flex flex-col gap-6"
      onSubmit={(event) => {
        event.preventDefault();
        // Sin carrito ni WhatsApp, los clientes no tendrían cómo comprar.
        if (!draft.cart && !draft.whatsappButton) return setError("Activa el carrito o muestra el botón de WhatsApp para que puedan comprarte.");
        if (draft.cart && draft.paymentMethods.length === 0 && !draft.whatsappButton) return setError("Elige al menos un método de pago.");
        const online = draft.paymentMethods.some((method) => PAYMENT_METHODS.find((item) => item.id === method)?.online);
        dispatch({ type: "comercio", patch: { ...draft, onlinePayments: online } });
        showToast("Ventas configuradas");
        onClose();
      }}
    >
      <section className="flex flex-col gap-4">
        <h3 className="text-sm font-semibold text-gris-900">Carrito de compras</h3>
        <Toggle label="Activar carrito de compras" checked={draft.cart} onChange={(cart) => set({ cart })} />
        {draft.cart && (
          <div className="animar-entrada grid grid-cols-2 gap-x-4 gap-y-5">
            <TextField
              label="Pedido mínimo"
              icon="credit-card"
              inputMode="numeric"
              placeholder="$ 0"
              value={toMoney(draft.minOrder)}
              onChange={(event) => set({ minOrder: toNumber(event.target.value) })}
              hint="Opcional. Déjalo vacío si no hay mínimo."
            />
            <TextField
              label="Unidades máximas por producto"
              icon="shopping-cart"
              inputMode="numeric"
              value={draft.maxUnits ? String(draft.maxUnits) : ""}
              placeholder="10"
              onChange={(event) => set({ maxUnits: Math.min(99, toNumber(event.target.value)) })}
            />
          </div>
        )}
      </section>

      <section className="flex flex-col gap-3">
        <h3 className="text-sm font-semibold text-gris-900">Botón de WhatsApp</h3>
        <OptionCards
          legend="Botón de WhatsApp"
          value={draft.whatsappButton ? "mostrar" : "quitar"}
          onChange={(value) => set({ whatsappButton: value === "mostrar" })}
          options={[
            { value: "mostrar", title: "Mostrar botón", description: "Además del carrito, te pueden escribir" },
            { value: "quitar", title: "Quitar botón", description: "Todo se compra con el carrito" },
          ]}
        />
      </section>

      <fieldset className="flex flex-col gap-3">
        <legend className="mb-3 text-sm font-semibold text-gris-900">Métodos de pago</legend>
        <div className="flex flex-wrap gap-2">
          {PAYMENT_METHODS.map((method) => (
            <ChipCheckbox
              key={method.id}
              addMode
              label={method.name}
              checked={draft.paymentMethods.includes(method.id)}
              onChange={(checked) => toggleMethod(method.id, checked)}
            />
          ))}
        </div>
        <p className="text-xs text-gris-700">Tarjeta, PSE y Nequi se cobran con la pasarela de Hubanti. Contraentrega: pagan al recibir.</p>
      </fieldset>

      <section className="flex flex-col gap-4">
        <h3 className="text-sm font-semibold text-gris-900">Envíos</h3>
        <div className="grid grid-cols-2 gap-x-4 gap-y-5">
          <TextField
            label="Costo de envío"
            icon="truck"
            inputMode="numeric"
            placeholder="$ 0"
            value={toMoney(draft.shippingCost)}
            onChange={(event) => set({ shippingCost: toNumber(event.target.value) })}
            hint="Bogotá y alrededores"
          />
          <TextField
            label="Envío gratis desde"
            icon="tag"
            inputMode="numeric"
            placeholder="$ 0"
            value={toMoney(draft.freeShippingFrom)}
            onChange={(event) => set({ freeShippingFrom: toNumber(event.target.value) })}
            hint="Opcional"
          />
        </div>
        <Toggle
          label="Envíos con Melonn (recogen, empacan y entregan por ti)"
          checked={draft.melonn}
          onChange={(melonn) => set({ melonn })}
        />
      </section>

      {error && (
        <p role="alert" className="rounded-lg bg-gris-100 px-4 py-3 text-sm text-peligro">
          {error}
        </p>
      )}

      <div className="flex justify-end gap-3">
        <Button variant="terciario" icon="x" onClick={onClose}>
          Cancelar
        </Button>
        <Button type="submit" icon="check">
          Guardar
        </Button>
      </div>
    </form>
  );
}
