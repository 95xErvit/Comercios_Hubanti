"use client";

import { useState } from "react";
import { usePanel } from "@/components/panel/PanelProvider";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Modal } from "@/components/ui/Modal";
import { Pill } from "@/components/ui/Pill";
import { cn } from "@/lib/cn";
import type { Section } from "@/lib/types";

/**
 * 3.11 / 4.5 "Ordenar secciones": portada y perfil arriba y pie de página abajo quedan fijos.
 * Se ordena arrastrando o con las flechas (también desde el teclado), y se ocultan o muestran.
 */
export function SortSectionsModal({ open, sections, onClose }: { open: boolean; sections: Section[]; onClose: () => void }) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Ordenar secciones"
      description="Arrastra las secciones o usa las flechas. La portada y el pie de página siempre van al principio y al final."
      className="max-w-[620px]"
    >
      {open && <SortForm sections={sections} onClose={onClose} />}
    </Modal>
  );
}

function SortForm({ sections, onClose }: { sections: Section[]; onClose: () => void }) {
  const { dispatch, showToast } = usePanel();
  const [order, setOrder] = useState(() => sections.map((section) => ({ id: section.id, title: section.title, visible: section.visible })));
  const [dragId, setDragId] = useState<string | null>(null);
  const [announce, setAnnounce] = useState("");

  const move = (index: number, offset: number) => {
    const to = index + offset;
    if (to < 0 || to >= order.length) return;
    const next = [...order];
    const [item] = next.splice(index, 1);
    next.splice(to, 0, item);
    setOrder(next);
    setAnnounce(`${item.title}: posición ${to + 1} de ${next.length}`);
  };

  const dropOn = (targetId: string) => {
    if (!dragId || dragId === targetId) return;
    const from = order.findIndex((item) => item.id === dragId);
    const to = order.findIndex((item) => item.id === targetId);
    move(from, to - from);
  };

  const save = () => {
    dispatch({ type: "ordenar-secciones", ids: order.map((item) => item.id) });
    order.forEach((item) => {
      const section = sections.find((candidate) => candidate.id === item.id);
      if (section && section.visible !== item.visible) dispatch({ type: "seccion", id: item.id, patch: { visible: item.visible } });
    });
    showToast("Orden de secciones guardado");
    onClose();
  };

  const square =
    "grid size-8 place-items-center rounded-full border border-gris-300 bg-white text-gris-900 transition-colors hover:border-gris-500 focus-visible:outline-2 focus-visible:outline-verde disabled:cursor-not-allowed disabled:opacity-40";

  return (
    <div className="flex flex-col gap-4">
      <FixedRow label="Portada y perfil" />
      <ol className="flex flex-col gap-2" aria-label="Secciones de tu página">
        {order.map((item, index) => (
          <li
            key={item.id}
            draggable
            onDragStart={(event) => {
              setDragId(item.id);
              event.dataTransfer.effectAllowed = "move";
            }}
            onDragEnd={() => setDragId(null)}
            onDragOver={(event) => event.preventDefault()}
            onDrop={() => dropOn(item.id)}
            className={cn(
              "flex items-center gap-3 rounded-lg border bg-white px-3 py-2.5 transition-[opacity,border-color,box-shadow] duration-200",
              dragId === item.id ? "border-verde opacity-60 shadow-md" : "border-gris-300",
              !item.visible && "border-dashed",
            )}
          >
            <span aria-hidden="true" className="cursor-grab text-gris-500 active:cursor-grabbing">
              <Icon name="dots-six" className="size-5" />
            </span>
            <span className={cn("min-w-0 flex-1 truncate text-sm font-semibold", item.visible ? "text-gris-900" : "text-gris-500")}>
              {item.title}
              {dragId === item.id && <span className="ml-2 text-xs font-normal text-verde">moviendo…</span>}
              {!item.visible && <span className="ml-2 text-xs font-normal">· oculta</span>}
            </span>
            <button type="button" aria-label={`Subir ${item.title}`} disabled={index === 0} onClick={() => move(index, -1)} className={square}>
              <Icon name="arrow-up" className="size-3.5" />
            </button>
            <button
              type="button"
              aria-label={`Bajar ${item.title}`}
              disabled={index === order.length - 1}
              onClick={() => move(index, 1)}
              className={square}
            >
              <Icon name="arrow-down" className="size-3.5" />
            </button>
            <Pill
              className="px-3 py-1.5 text-xs"
              aria-label={`${item.visible ? "Ocultar" : "Mostrar"} ${item.title}`}
              onClick={() => setOrder(order.map((row) => (row.id === item.id ? { ...row, visible: !row.visible } : row)))}
            >
              <Icon name={item.visible ? "eye-slash" : "eye"} className="size-3.5" />
              {item.visible ? "Ocultar" : "Mostrar"}
            </Pill>
          </li>
        ))}
      </ol>
      <FixedRow label="Pie de página" />
      <p aria-live="polite" className="sr-only">
        {announce}
      </p>
      <div className="flex justify-end gap-3">
        <Button variant="terciario" icon="x" onClick={onClose}>
          Cancelar
        </Button>
        <Button icon="check" onClick={save}>
          Guardar orden
        </Button>
      </div>
    </div>
  );
}

function FixedRow({ label }: { label: string }) {
  return (
    <p className="flex items-center gap-3 rounded-lg bg-gris-100 px-3 py-2.5 text-sm text-gris-700">
      <Icon name="lock" className="size-4" />
      <span className="font-semibold text-gris-900">{label}</span>
      <span className="ml-auto text-xs">Fijo</span>
    </p>
  );
}
