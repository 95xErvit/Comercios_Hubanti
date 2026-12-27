"use client";

import { useState, type ReactNode } from "react";
import { usePanel } from "@/components/panel/PanelProvider";
import { type StoryPart } from "@/components/site/Wall";
import { Button } from "@/components/ui/Button";
import { Toggle } from "@/components/ui/Choices";
import { FileField, TextAreaField, TextField } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";
import { Modal } from "@/components/ui/Modal";
import { Pill } from "@/components/ui/Pill";
import { cn } from "@/lib/cn";
import { readImage } from "@/lib/image";
import { emptySectionData, newId, pageAddress } from "@/lib/site";
import type { AllyItem, FaqItem, LocationInfo, ReviewItem, Section, SectionData, StoryBlock, TeamMember, ValueItem } from "@/lib/types";
import { FilePill } from "./FilePill";

/**
 * Ventanas "Editar …" de las secciones del muro (3.2 a 3.9 del Figma).
 * Cada una trabaja sobre una copia: "Cancelar" la descarta y "Guardar" la aplica.
 * Todas terminan con el interruptor "Mostrar sección".
 */

/** Qué se está editando: una sección completa o una parte de "Nuestra historia". */
export interface SectionModalTarget {
  section: Section;
  part?: StoryPart;
}

/** Secciones que se editan en ventana (productos y prácticas se editan dentro del muro). */
export function editsInModal(section: Section): boolean {
  return section.type !== "productos" && section.type !== "practicas" && section.type !== "contacto";
}

export function SectionEditModal({ target, onClose }: { target: SectionModalTarget | null; onClose: () => void }) {
  const info = target ? modalInfo(target) : null;
  return (
    <Modal open={target !== null} onClose={onClose} title={info?.title ?? ""} description={info?.description} className="max-w-[760px]">
      {/* Se monta al abrir: siempre parte de los datos actuales. */}
      {target && <SectionForm key={`${target.section.id}-${target.part ?? ""}`} target={target} onClose={onClose} />}
    </Modal>
  );
}

function modalInfo({ section, part }: SectionModalTarget): { title: string; description: string } {
  if (part === "mission") return { title: "Editar Misión", description: "Cuenta para qué existe tu emprendimiento, en pocas palabras." };
  if (part === "vision") return { title: "Editar Visión", description: "Cuenta a dónde quieres llegar en unos años." };
  if (part === "values") return { title: "Editar Valores", description: "Agrega de 3 a 5 valores. Cada uno con una frase corta." };
  const byType: Partial<Record<Section["type"], string>> = {
    historia: "Cuéntale a la gente quién eres y por qué haces lo que haces.",
    resenas: "Muestra lo que dicen tus clientes. Tú eliges cuáles se ven.",
    preguntas: "Responde las dudas que más te hacen tus clientes.",
    ubicacion: "Dile a tus clientes dónde encontrarte o hasta dónde llegas.",
    aliados: "Muestra los logos de quienes te apoyan o con quienes trabajas.",
    equipo: "Presenta a las personas detrás de tu emprendimiento.",
  };
  return { title: `Editar ${section.title}`, description: byType[section.type] ?? "Escribe lo que quieres contar en esta sección." };
}

function SectionForm({ target, onClose }: { target: SectionModalTarget; onClose: () => void }) {
  const { site, dispatch, showToast } = usePanel();
  const { section, part } = target;
  const initial: SectionData = { ...emptySectionData(section.type), ...section.data };
  const [data, setData] = useState<SectionData>(initial);
  const [fields, setFields] = useState({ title: section.title, body: section.body, image: section.image });
  // "Mostrar sección": en Misión, Visión y Valores es de cada tarjeta; en lo demás, de la sección.
  const [visible, setVisible] = useState(() => {
    if (part === "mission") return initial.mission?.visible ?? true;
    if (part === "vision") return initial.vision?.visible ?? true;
    if (part === "values") return initial.values?.visible ?? true;
    return section.visible;
  });
  const set = (patch: Partial<SectionData>) => setData((current) => ({ ...current, ...patch }));

  const save = () => {
    if (part) {
      const key = part;
      const block = data[key];
      if (block) dispatch({ type: "datos-seccion", id: section.id, data: { [key]: { ...block, visible } } });
    } else {
      dispatch({
        type: "seccion",
        id: section.id,
        patch: { ...fields, title: fields.title.trim() || section.title, visible, data: cleanData(section.type, data) },
      });
    }
    showToast(`${part ? modalInfo(target).title.replace("Editar ", "") : fields.title.trim() || section.title} actualizada`);
    onClose();
  };

  let body: ReactNode;
  if (part === "mission" || part === "vision") {
    const block = data[part] ?? { text: "", image: "", visible: true };
    body = <StoryBlockForm part={part} block={block} onChange={(next) => set({ [part]: next })} />;
  } else if (part === "values") {
    body = <ValuesForm items={data.values?.items ?? []} onChange={(items) => set({ values: { items, visible: data.values?.visible ?? true } })} />;
  } else {
    switch (section.type) {
      case "resenas":
        body = <ReviewsForm items={data.reviews ?? []} address={`${pageAddress(site)}/resena`} onChange={(reviews) => set({ reviews })} />;
        break;
      case "preguntas":
        body = <FaqForm items={data.faqs ?? []} onChange={(faqs) => set({ faqs })} />;
        break;
      case "ubicacion":
        body = <LocationForm location={data.location ?? emptySectionData("ubicacion").location!} onChange={(location) => set({ location })} />;
        break;
      case "aliados":
        body = <AlliesForm items={data.allies ?? []} onChange={(allies) => set({ allies })} />;
        break;
      case "equipo":
        body = <TeamForm items={data.team ?? []} onChange={(team) => set({ team })} />;
        break;
      default:
        body = <TextSectionForm section={section} fields={fields} onChange={(patch) => setFields((current) => ({ ...current, ...patch }))} />;
    }
  }

  return (
    <form
      className="flex flex-col gap-5"
      onSubmit={(event) => {
        event.preventDefault();
        save();
      }}
    >
      {body}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gris-150 pt-4">
        <Toggle label="Mostrar sección" checked={visible} onChange={setVisible} />
        <div className="flex gap-3">
          <Button variant="terciario" icon="x" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" icon="check">
            Guardar
          </Button>
        </div>
      </div>
    </form>
  );
}

/** Quita filas vacías antes de guardar. */
function cleanData(type: Section["type"], data: SectionData): SectionData {
  if (type === "preguntas") return { ...data, faqs: (data.faqs ?? []).filter((faq) => faq.question.trim() || faq.answer.trim()) };
  if (type === "resenas") return { ...data, reviews: (data.reviews ?? []).filter((review) => review.name.trim() || review.text.trim()) };
  if (type === "equipo") return { ...data, team: (data.team ?? []).filter((person) => person.name.trim()) };
  if (type === "aliados") return { ...data, allies: (data.allies ?? []).filter((ally) => ally.name.trim() || ally.logo) };
  if (type === "historia" && data.values) {
    return { ...data, values: { ...data.values, items: data.values.items.filter((item) => item.name.trim()) } };
  }
  return data;
}

/* ---------- Utilidades de listas ---------- */

function move<T>(items: T[], index: number, offset: number): T[] {
  const to = index + offset;
  if (to < 0 || to >= items.length) return items;
  const next = [...items];
  const [item] = next.splice(index, 1);
  next.splice(to, 0, item);
  return next;
}

function update<T extends { id: string }>(items: T[], id: string, patch: Partial<T>): T[] {
  return items.map((item) => (item.id === id ? { ...item, ...patch } : item));
}

/** ↑ ↓ Quitar de cada fila. */
function RowActions({ label, index, count, onMove, onRemove }: { label: string; index: number; count: number; onMove: (offset: number) => void; onRemove: () => void }) {
  const square =
    "grid size-8 place-items-center rounded-full border border-gris-300 bg-white text-gris-900 transition-colors hover:border-gris-500 focus-visible:outline-2 focus-visible:outline-verde disabled:cursor-not-allowed disabled:opacity-40";
  return (
    <div className="flex shrink-0 items-center gap-1.5">
      <button type="button" aria-label={`Subir ${label}`} disabled={index === 0} onClick={() => onMove(-1)} className={square}>
        <Icon name="arrow-up" className="size-3.5" />
      </button>
      <button type="button" aria-label={`Bajar ${label}`} disabled={index === count - 1} onClick={() => onMove(1)} className={square}>
        <Icon name="arrow-down" className="size-3.5" />
      </button>
      <Pill onClick={onRemove} aria-label={`Quitar ${label}`} className="px-3 py-1.5 text-xs hover:border-peligro hover:text-peligro">
        <Icon name="trash" className="size-3.5" />
        Quitar
      </Pill>
    </div>
  );
}

function AddRow({ children, onClick, disabled }: { children: ReactNode; onClick: () => void; disabled?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="flex items-center justify-center gap-2 rounded-lg border border-dashed border-gris-500 px-4 py-2.5 text-sm font-semibold text-gris-900 transition-colors hover:border-verde hover:text-verde focus-visible:outline-2 focus-visible:outline-verde disabled:cursor-not-allowed disabled:opacity-50"
    >
      <Icon name="plus" className="size-4" />
      {children}
    </button>
  );
}

/* ---------- Nuestra historia y secciones de texto ---------- */

function TextSectionForm({
  section,
  fields,
  onChange,
}: {
  section: Section;
  fields: { title: string; body: string; image: string };
  onChange: (patch: Partial<{ title: string; body: string; image: string }>) => void;
}) {
  const [fileName, setFileName] = useState(fields.image ? "foto-actual.jpg" : "");
  const story = section.type === "historia";
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-5">
      <TextField
        label="Título"
        icon="pencil-simple"
        value={fields.title}
        maxLength={40}
        onChange={(event) => onChange({ title: event.target.value })}
        hint="Máximo 40 caracteres."
      />
      {story ? (
        <FileField
          label="Foto de la sección"
          buttonLabel="Cambiar foto"
          placeholder="Sube una foto"
          fileName={fileName}
          hint="Arrastra la imagen o haz clic para subirla"
          onFiles={async ([file]) => {
            onChange({ image: await readImage(file) });
            setFileName(file.name);
          }}
        />
      ) : (
        <span />
      )}
      <TextAreaField
        label={story ? "Cuéntale a la gente tu historia" : "Contenido"}
        className="col-span-2"
        rows={4}
        value={fields.body}
        placeholder={story ? "Empezamos en 2019 cultivando sin químicos en…" : "Escribe aquí lo que quieres contar en esta sección."}
        onChange={(event) => onChange({ body: event.target.value })}
        hint={story ? "Escribe como le hablarías a un cliente. Misión, visión y valores se editan en sus tarjetas." : undefined}
      />
    </div>
  );
}

const STORY_EXAMPLES: Record<"mission" | "vision", string> = {
  mission: "“Llevar alimentos frescos y sin químicos de nuestra huerta a la mesa de las familias de Bogotá, con precios justos para quienes cultivan.”",
  vision: "“Ser en 2030 la red de huertas campesinas más querida de la sabana, con 20 familias viviendo del campo.”",
};

const STORY_MAX = 300;

/** 3.2 Misión / 3.3 Visión. */
function StoryBlockForm({ part, block, onChange }: { part: "mission" | "vision"; block: StoryBlock; onChange: (block: StoryBlock) => void }) {
  const [fileName, setFileName] = useState(block.image ? "foto-actual.jpg" : "");
  const label = part === "mission" ? "Tu misión" : "Tu visión";
  return (
    <>
      <TextAreaField
        label={label}
        rows={4}
        maxLength={STORY_MAX}
        value={block.text}
        placeholder={part === "mission" ? "Existimos para…" : "En unos años queremos…"}
        onChange={(event) => onChange({ ...block, text: event.target.value })}
        hint={`${block.text.length}/${STORY_MAX} caracteres`}
      />
      <div className="flex flex-col gap-1 rounded-lg bg-gris-100 px-4 py-3">
        <p className="text-xs font-semibold text-gris-900">Ejemplo</p>
        <p className="text-sm text-gris-700">{STORY_EXAMPLES[part]}</p>
      </div>
      <FileField
        label="Foto (opcional)"
        buttonLabel="Subir foto"
        placeholder="Sin foto"
        fileName={fileName}
        onFiles={async ([file]) => {
          onChange({ ...block, image: await readImage(file) });
          setFileName(file.name);
        }}
      />
    </>
  );
}

const VALUE_SUGGESTIONS = ["Honestidad", "Trabajo en comunidad", "Salud", "Cuidado del agua", "Respeto por la tierra", "Comercio justo"];
const MAX_VALUES = 5;

/** 3.4 Valores. */
function ValuesForm({ items, onChange }: { items: ValueItem[]; onChange: (items: ValueItem[]) => void }) {
  const add = (name = "") => onChange([...items, { id: newId("valor"), name, description: "" }]);
  const suggestions = VALUE_SUGGESTIONS.filter((name) => !items.some((item) => item.name.toLowerCase() === name.toLowerCase())).slice(0, 4);
  const full = items.length >= MAX_VALUES;
  return (
    <>
      <ul className="flex flex-col gap-3">
        {items.map((item, index) => (
          <li key={item.id} className="animar-entrada flex items-end gap-3">
            <TextField
              className="flex-1"
              label="Valor"
              icon="star"
              value={item.name}
              maxLength={40}
              placeholder="Ej. Respeto por la tierra"
              onChange={(event) => onChange(update(items, item.id, { name: event.target.value }))}
            />
            <TextField
              className="flex-1"
              label="Descripción corta"
              icon="pencil-simple"
              value={item.description}
              maxLength={60}
              placeholder="Ej. Cultivamos sin químicos"
              onChange={(event) => onChange(update(items, item.id, { description: event.target.value }))}
            />
            <div className="pb-2">
              <RowActions
                label={item.name || `valor ${index + 1}`}
                index={index}
                count={items.length}
                onMove={(offset) => onChange(move(items, index, offset))}
                onRemove={() => onChange(items.filter((value) => value.id !== item.id))}
              />
            </div>
          </li>
        ))}
      </ul>
      <AddRow onClick={() => add()} disabled={full}>
        {full ? `Máximo ${MAX_VALUES} valores` : "Agregar valor"}
      </AddRow>
      {suggestions.length > 0 && !full && (
        <div className="flex flex-col gap-2">
          <p className="text-sm font-semibold text-gris-900">Sugerencias</p>
          <div className="flex flex-wrap gap-2">
            {suggestions.map((name) => (
              <Pill key={name} onClick={() => add(name)} className="text-xs">
                <Icon name="plus" className="size-3.5" />
                {name}
              </Pill>
            ))}
          </div>
        </div>
      )}
      {items.length < 3 && <p className="text-xs text-gris-700">Te recomendamos al menos 3 valores.</p>}
    </>
  );
}

/** 3.5 Reseñas. */
function ReviewsForm({ items, address, onChange }: { items: ReviewItem[]; address: string; onChange: (items: ReviewItem[]) => void }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const add = () => {
    const review: ReviewItem = { id: newId("resena"), name: "", stars: 5, text: "", visible: true };
    onChange([review, ...items]);
    setOpenId(review.id);
  };
  return (
    <>
      {items.length === 0 && <p className="rounded-lg bg-gris-100 px-4 py-3 text-sm text-gris-700">Aún no tienes reseñas.</p>}
      <ul className="flex flex-col gap-2">
        {items.map((review) => {
          const open = openId === review.id;
          return (
            <li key={review.id} className={cn("animar-entrada flex flex-col gap-3 rounded-lg border p-3", open ? "border-verde" : "border-gris-300")}>
              <div className="flex items-center gap-3">
                <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-full bg-gris-150 text-sm font-semibold text-gris-900">
                  {review.name.charAt(0).toUpperCase() || "?"}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-2 text-sm font-semibold text-gris-900">
                    {review.name || "Sin nombre"}
                    <span className="text-xs font-normal text-gris-700">{"★".repeat(review.stars)}</span>
                  </p>
                  <p className="truncate text-xs text-gris-700">{review.text || "Sin texto"}</p>
                </div>
                <Toggle
                  label={review.visible ? "Visible" : "Oculta"}
                  checked={review.visible}
                  onChange={(visible) => onChange(update(items, review.id, { visible }))}
                />
                <Pill className="px-3 py-1.5 text-xs" aria-expanded={open} onClick={() => setOpenId(open ? null : review.id)}>
                  <Icon name={open ? "check" : "pencil-simple"} className="size-3.5" />
                  {open ? "Listo" : "Editar"}
                </Pill>
              </div>
              {open && (
                <div className="animar-entrada grid grid-cols-[1fr_auto] gap-x-4 gap-y-4">
                  <TextField
                    label="Nombre"
                    value={review.name}
                    maxLength={40}
                    placeholder="Ej. Marta G."
                    onChange={(event) => onChange(update(items, review.id, { name: event.target.value }))}
                  />
                  <StarPicker value={review.stars} onChange={(stars) => onChange(update(items, review.id, { stars }))} />
                  <TextAreaField
                    className="col-span-2"
                    label="Lo que dijo"
                    rows={2}
                    maxLength={240}
                    value={review.text}
                    onChange={(event) => onChange(update(items, review.id, { text: event.target.value }))}
                  />
                  <Pill
                    className="col-span-2 justify-self-start text-xs hover:border-peligro hover:text-peligro"
                    onClick={() => onChange(items.filter((item) => item.id !== review.id))}
                  >
                    <Icon name="trash" className="size-3.5" />
                    Quitar reseña
                  </Pill>
                </div>
              )}
            </li>
          );
        })}
      </ul>
      <AddRow onClick={add}>Agregar reseña a mano</AddRow>
      <div className="flex flex-col gap-2 rounded-lg bg-gris-100 p-4">
        <p className="text-sm font-semibold text-gris-900">Enlace para pedir reseñas</p>
        <p className="text-xs text-gris-700">Compártelo por WhatsApp con tus clientes. Las reseñas nuevas llegan ocultas hasta que las apruebes.</p>
        <div className="flex items-center gap-3">
          <TextField className="flex-1" label="Enlace para pedir reseñas" hideLabel icon="link" value={address} readOnly />
          <Button
            variant="secundario"
            icon={copied ? "check" : "copy"}
            onClick={() => {
              void navigator.clipboard?.writeText(`https://${address}`).catch(() => {});
              setCopied(true);
              window.setTimeout(() => setCopied(false), 2000);
            }}
          >
            {copied ? "Copiado" : "Copiar enlace"}
          </Button>
        </div>
      </div>
    </>
  );
}

function StarPicker({ value, onChange }: { value: number; onChange: (value: number) => void }) {
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-2 text-sm text-etiqueta">Estrellas</legend>
      <div className="flex h-12 items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            aria-label={`${star} ${star === 1 ? "estrella" : "estrellas"}`}
            aria-pressed={value === star}
            onClick={() => onChange(star)}
            className="grid size-8 place-items-center rounded-full text-verde transition-transform hover:scale-110 focus-visible:outline-2 focus-visible:outline-verde"
          >
            <Icon name={star <= value ? "star-fill" : "star"} className="size-5" />
          </button>
        ))}
      </div>
    </fieldset>
  );
}

/** 3.6 Preguntas frecuentes. */
function FaqForm({ items, onChange }: { items: FaqItem[]; onChange: (items: FaqItem[]) => void }) {
  return (
    <>
      <ul className="flex flex-col gap-3">
        {items.map((faq, index) => (
          <li key={faq.id} className="animar-entrada flex flex-col gap-3 rounded-lg bg-gris-100 p-4">
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-semibold text-gris-900">Pregunta {index + 1}</p>
              <RowActions
                label={`pregunta ${index + 1}`}
                index={index}
                count={items.length}
                onMove={(offset) => onChange(move(items, index, offset))}
                onRemove={() => onChange(items.filter((item) => item.id !== faq.id))}
              />
            </div>
            <TextField
              label="Pregunta"
              icon="pencil-simple"
              value={faq.question}
              maxLength={120}
              placeholder="¿Hacen envíos a domicilio?"
              onChange={(event) => onChange(update(items, faq.id, { question: event.target.value }))}
            />
            <TextAreaField
              label="Respuesta"
              rows={2}
              value={faq.answer}
              maxLength={400}
              placeholder="Sí, en Bogotá y municipios cercanos."
              onChange={(event) => onChange(update(items, faq.id, { answer: event.target.value }))}
            />
          </li>
        ))}
      </ul>
      <AddRow onClick={() => onChange([...items, { id: newId("faq"), question: "", answer: "" }])}>Agregar pregunta</AddRow>
    </>
  );
}

/** 3.7 Ubicación. */
function LocationForm({ location, onChange }: { location: LocationInfo; onChange: (location: LocationInfo) => void }) {
  const [zone, setZone] = useState("");
  const set = (patch: Partial<LocationInfo>) => onChange({ ...location, ...patch });
  const addZone = () => {
    const clean = zone.trim();
    if (clean && !location.zones.some((item) => item.toLowerCase() === clean.toLowerCase())) set({ zones: [...location.zones, clean] });
    setZone("");
  };
  const physical = location.mode === "fisico";
  return (
    <>
      <div role="radiogroup" aria-label="Cómo te encuentran" className="flex gap-2">
        {(
          [
            { id: "fisico", label: "Tengo punto físico" },
            { id: "domicilios", label: "Solo domicilios" },
          ] as const
        ).map((option) => (
          <Pill
            key={option.id}
            role="radio"
            aria-checked={location.mode === option.id}
            variant={location.mode === option.id ? "oscura" : "blanca"}
            onClick={() => set({ mode: option.id })}
            className="animar-seleccion"
          >
            {option.label}
          </Pill>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-x-4 gap-y-5">
        {physical && (
          <TextField
            label="Dirección"
            icon="map-pin"
            value={location.address}
            placeholder="Vereda La Esperanza, km 3"
            onChange={(event) => set({ address: event.target.value })}
          />
        )}
        <TextField
          className={physical ? undefined : "col-span-2"}
          label="Ciudad o municipio"
          icon="globe"
          value={location.city}
          placeholder="Bogotá"
          onChange={(event) => set({ city: event.target.value })}
        />
        {physical && (
          <div className="col-span-2 grid h-36 place-items-center rounded-lg bg-gris-150 text-sm text-gris-700">
            <span className="flex items-center gap-2">
              <Icon name="map-pin" className="size-4" />
              El mapa se ubica con tu dirección
            </span>
          </div>
        )}
        <TextField
          className="col-span-2"
          label="Horario de atención"
          icon="clock"
          value={location.schedule}
          placeholder="Lunes a sábado, 8 a.m. a 5 p.m."
          onChange={(event) => set({ schedule: event.target.value })}
        />
      </div>
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-sm font-semibold text-gris-900">Zonas de entrega</legend>
        <div className="flex flex-wrap items-center gap-2">
          {location.zones.map((item) => (
            <span key={item} className="animar-entrada inline-flex items-center gap-1 rounded-full border border-gris-300 bg-white py-1 pr-1 pl-3 text-sm text-gris-900">
              {item}
              <button
                type="button"
                aria-label={`Quitar ${item}`}
                onClick={() => set({ zones: location.zones.filter((value) => value !== item) })}
                className="grid size-6 place-items-center rounded-full text-gris-700 hover:bg-gris-100 hover:text-peligro focus-visible:outline-2 focus-visible:outline-verde"
              >
                <Icon name="x" className="size-3.5" />
              </button>
            </span>
          ))}
        </div>
        <div className="flex items-start gap-3">
          <TextField
            className="max-w-[280px] flex-1"
            label="Nueva zona de entrega"
            hideLabel
            icon="truck"
            placeholder="Ej. Zipaquirá"
            value={zone}
            maxLength={40}
            onChange={(event) => setZone(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                addZone();
              }
            }}
          />
          <Button variant="secundario" icon="plus" onClick={addZone}>
            Agregar zona
          </Button>
        </div>
      </fieldset>
    </>
  );
}

/** 3.8 Aliados. */
function AlliesForm({ items, onChange }: { items: AllyItem[]; onChange: (items: AllyItem[]) => void }) {
  const [linkId, setLinkId] = useState<string | null>(null);
  return (
    <ul className="grid grid-cols-3 gap-3">
      {items.map((ally) => (
        <li key={ally.id} className="animar-entrada flex flex-col gap-2 rounded-lg bg-gris-100 p-3">
          <div className="grid h-20 place-items-center overflow-hidden rounded-md bg-gris-150">
            {ally.logo ? (
              // eslint-disable-next-line @next/next/no-img-element -- imagen local del comercio (data URL)
              <img src={ally.logo} alt={`Logo de ${ally.name}`} className="size-full object-contain" />
            ) : (
              <span className="text-xs text-gris-700">Sin logo</span>
            )}
          </div>
          <TextField
            label={`Nombre del aliado`}
            hideLabel
            icon="user"
            value={ally.name}
            placeholder="Nombre del aliado"
            maxLength={40}
            onChange={(event) => onChange(update(items, ally.id, { name: event.target.value }))}
          />
          {linkId === ally.id && (
            <TextField
              label={`Enlace de ${ally.name || "el aliado"}`}
              hideLabel
              icon="link"
              value={ally.url}
              placeholder="https://…"
              onChange={(event) => onChange(update(items, ally.id, { url: event.target.value }))}
            />
          )}
          <div className="flex flex-wrap gap-1.5">
            <FilePill className="px-3 py-1.5 text-xs" onFile={async (file) => onChange(update(items, ally.id, { logo: await readImage(file, 400) }))}>
              <Icon name="upload-simple" className="size-3.5" />
              Cambiar
            </FilePill>
            <Pill className="px-3 py-1.5 text-xs" aria-expanded={linkId === ally.id} onClick={() => setLinkId(linkId === ally.id ? null : ally.id)}>
              <Icon name="link" className="size-3.5" />
              Enlace
            </Pill>
            <Pill className="px-3 py-1.5 text-xs hover:border-peligro hover:text-peligro" onClick={() => onChange(items.filter((item) => item.id !== ally.id))}>
              <Icon name="trash" className="size-3.5" />
              Quitar
            </Pill>
          </div>
        </li>
      ))}
      <li>
        <button
          type="button"
          onClick={() => onChange([...items, { id: newId("aliado"), name: "", logo: "", url: "" }])}
          className="group flex h-full min-h-[150px] w-full flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-gris-500 text-sm font-semibold text-gris-900 transition-colors hover:border-verde hover:text-verde focus-visible:outline-2 focus-visible:outline-verde"
        >
          <Icon name="plus" className="size-5 transition-transform duration-300 group-hover:rotate-90" />
          Agregar aliado
        </button>
      </li>
    </ul>
  );
}

/** 3.9 Equipo. */
function TeamForm({ items, onChange }: { items: TeamMember[]; onChange: (items: TeamMember[]) => void }) {
  return (
    <>
      <ul className="flex flex-col gap-3">
        {items.map((person, index) => (
          <li key={person.id} className="animar-entrada flex items-end gap-3">
            <PhotoPicker
              label={`Foto de ${person.name || "la persona"}`}
              photo={person.photo}
              onFile={async (file) => onChange(update(items, person.id, { photo: await readImage(file, 400) }))}
            />
            <TextField
              className="flex-1"
              label="Nombre"
              value={person.name}
              maxLength={40}
              placeholder="Ej. Rosa M."
              onChange={(event) => onChange(update(items, person.id, { name: event.target.value }))}
            />
            <TextField
              className="flex-1"
              label="Rol"
              icon="certificate"
              value={person.role}
              maxLength={40}
              placeholder="Ej. Fundadora"
              onChange={(event) => onChange(update(items, person.id, { role: event.target.value }))}
            />
            <div className="pb-2">
              <RowActions
                label={person.name || `persona ${index + 1}`}
                index={index}
                count={items.length}
                onMove={(offset) => onChange(move(items, index, offset))}
                onRemove={() => onChange(items.filter((item) => item.id !== person.id))}
              />
            </div>
          </li>
        ))}
      </ul>
      <AddRow onClick={() => onChange([...items, { id: newId("persona"), name: "", role: "", photo: "" }])}>Agregar persona</AddRow>
    </>
  );
}

/** Círculo "Foto" que abre el selector de imagen. */
function PhotoPicker({ label, photo, onFile }: { label: string; photo: string; onFile: (file: File) => void }) {
  return (
    <label className="grid size-14 shrink-0 cursor-pointer place-items-center overflow-hidden rounded-full bg-gris-150 text-[11px] text-gris-700 transition-colors hover:bg-gris-300 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-verde">
      {photo ? (
        // eslint-disable-next-line @next/next/no-img-element -- imagen local del comercio (data URL)
        <img src={photo} alt="" className="size-full object-cover" />
      ) : (
        "Foto"
      )}
      <span className="sr-only">{label}</span>
      <input
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="sr-only"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) onFile(file);
          event.target.value = "";
        }}
      />
    </label>
  );
}
