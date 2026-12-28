"use client";

import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { usePanel } from "@/components/panel/PanelProvider";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";
import { Modal } from "@/components/ui/Modal";
import { planAllows } from "@/lib/account";
import { planForSite, TEMPLATES } from "@/lib/catalog";
import { cn } from "@/lib/cn";
import { LEGACY_TO_LAYOUT } from "@/lib/layouts";
import type { SiteType, TemplateId } from "@/lib/types";

/** Tipos que se crean desde Mis sitios (la landing ya existe desde el registro). */
const CREATABLE: { id: Exclude<SiteType, "landing">; name: string; description: string; suffix: string }[] = [
  { id: "web", name: "Web completa", description: "Inicio, Productos, Nuestra historia y Contacto", suffix: "Web" },
  { id: "tienda", name: "Tienda en línea", description: "Carrito, categorías y pagos en línea", suffix: "Tienda" },
];

/**
 * 5.6 "Crea tu web completa" / 5.6F "Crear tienda en línea": nombre, tipo y disposición.
 * Toma el logo, los colores y los productos del sitio que ya existe.
 */
export function CreateSiteModal({ type, onClose }: { type: Exclude<SiteType, "landing"> | null; onClose: () => void }) {
  return (
    <Modal
      open={type !== null}
      onClose={onClose}
      title={type === "tienda" ? "Crea tu tienda en línea" : "Crea tu web completa"}
      description="Ponle nombre y elige cómo quieres que se vea. Tomamos tu logo, tus colores y tu contenido de los sitios que ya tienes."
      className="max-w-[720px]"
    >
      {type && <CreateSiteForm initialType={type} onClose={onClose} />}
    </Modal>
  );
}

function CreateSiteForm({ initialType, onClose }: { initialType: Exclude<SiteType, "landing">; onClose: () => void }) {
  const router = useRouter();
  const { account, site, addSite, showToast } = usePanel();
  const exists = (type: SiteType) => account.sites.some((item) => item.siteType === type);
  const [type, setType] = useState(initialType);
  const suffix = (id: SiteType) => CREATABLE.find((option) => option.id === id)?.suffix ?? "";
  const [name, setName] = useState(`${site.profile.name} - ${suffix(initialType)}`);
  const [nameTouched, setNameTouched] = useState(false);
  const [template, setTemplate] = useState<TemplateId>(site.template);
  const typeName = useId();
  const templateName = useId();

  const choose = (next: Exclude<SiteType, "landing">) => {
    setType(next);
    // El nombre sugerido sigue al tipo mientras el comercio no lo haya escrito.
    if (!nameTouched) setName(`${site.profile.name} - ${suffix(next)}`);
  };

  return (
    <form
      className="flex flex-col gap-5"
      onSubmit={(event) => {
        event.preventDefault();
        // Provisional hasta la etapa de selectores: la disposición equivalente a la elegida.
        addSite(type, name, LEGACY_TO_LAYOUT[type][template]);
        showToast(`${type === "tienda" ? "Tu tienda" : "Tu web"} quedó creada en borrador`);
        // Sin onClose: cerrar limpia ?crear= de la dirección y eso cancelaría ir al editor.
        router.push("/admin/editor");
      }}
    >
      <TextField
        label="Nombre del sitio"
        value={name}
        maxLength={60}
        required
        onChange={(event) => {
          setName(event.target.value);
          setNameTouched(true);
        }}
        hint="Así se llamará en Mis sitios."
      />

      <fieldset className="flex flex-col gap-3">
        <legend className="mb-3 text-sm font-semibold text-gris-900">Tipo de sitio</legend>
        <div className="grid grid-cols-2 gap-3">
          {CREATABLE.map((option) => {
            const allowed = planAllows(account, option.id);
            const taken = exists(option.id);
            const disabled = !allowed || taken;
            const selected = type === option.id;
            return (
              <label
                key={option.id}
                className={cn(
                  "flex flex-col gap-1 rounded-lg px-4 py-3 transition-colors",
                  "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-verde",
                  disabled
                    ? "cursor-not-allowed border border-gris-150 bg-gris-50 text-gris-500"
                    : selected
                      ? "cursor-pointer border-2 border-verde bg-verde-claro text-gris-900"
                      : "cursor-pointer border border-gris-300 bg-white text-gris-900 hover:border-gris-500",
                )}
              >
                <input
                  type="radio"
                  name={typeName}
                  checked={selected}
                  disabled={disabled}
                  onChange={() => choose(option.id)}
                  className="sr-only"
                />
                <span className="flex items-center gap-2 text-base font-semibold">
                  <span
                    aria-hidden="true"
                    className={cn("size-2.5 shrink-0 rounded-full", selected && !disabled ? "bg-verde" : "border border-current")}
                  />
                  {option.name}
                </span>
                <span className="flex items-center gap-1 text-xs">
                  {!allowed ? (
                    <>
                      <Icon name="lock" className="size-3.5" />
                      Disponible en {planForSite(option.id).name}
                    </>
                  ) : taken ? (
                    "Ya la tienes en Mis sitios"
                  ) : (
                    <span className="text-gris-700">{option.description}</span>
                  )}
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-3 text-sm font-semibold text-gris-900">Disposición</legend>
        <div className="grid grid-cols-3 gap-3">
          {TEMPLATES.map((option) => {
            const selected = template === option.id;
            return (
              <label
                key={option.id}
                className={cn(
                  "animar-seleccion flex cursor-pointer flex-col gap-2 rounded-lg p-2 transition-colors",
                  "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-verde",
                  selected ? "border-2 border-verde bg-verde-claro" : "border border-gris-300 bg-white hover:border-gris-500",
                )}
              >
                <input type="radio" name={templateName} checked={selected} onChange={() => setTemplate(option.id)} className="sr-only" />
                <LayoutThumb id={option.id} />
                <span className="px-1 text-sm font-semibold text-gris-900">{option.name}</span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <div className="flex justify-end gap-3">
        <Button variant="terciario" icon="x" onClick={onClose}>
          Cancelar
        </Button>
        <Button type="submit" icon="plus" disabled={exists(type) || !planAllows(account, type)}>
          {type === "tienda" ? "Crear tienda" : "Crear web"}
        </Button>
      </div>
    </form>
  );
}

/** Miniatura de cada disposición: vitrina (portada y fila), mosaico o perfil centrado. */
function LayoutThumb({ id }: { id: TemplateId }) {
  const block = "rounded-sm bg-gris-300";
  return (
    <span aria-hidden="true" className="flex h-[70px] flex-col gap-1 rounded-md bg-gris-100 p-2">
      {id === "alimentos" && (
        <>
          <span className={cn(block, "h-6")} />
          <span className="grid flex-1 grid-cols-3 gap-1">
            {[0, 1, 2].map((item) => (
              <span key={item} className={block} />
            ))}
          </span>
        </>
      )}
      {id === "artesania" && (
        <span className="grid flex-1 grid-cols-3 grid-rows-2 gap-1">
          <span className={cn(block, "row-span-2")} />
          <span className={block} />
          <span className={block} />
          <span className={cn(block, "col-span-2")} />
        </span>
      )}
      {id === "servicios" && (
        <>
          <span className={cn(block, "mx-auto size-5 rounded-full")} />
          <span className={cn(block, "mx-auto h-1.5 w-1/2")} />
          {[0, 1].map((item) => (
            <span key={item} className={cn(block, "h-2")} />
          ))}
        </>
      )}
    </span>
  );
}
