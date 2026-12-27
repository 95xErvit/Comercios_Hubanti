"use client";

import { useState, type ReactNode } from "react";
import { usePanel } from "@/components/panel/PanelProvider";
import { SiteFooter } from "@/components/site/SiteFooter";
import { Toggle } from "@/components/ui/Choices";
import { SelectField, TextField } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";
import { Pill } from "@/components/ui/Pill";
import { getSocialNetwork, LEGAL_SUGGESTIONS, MAX_PDF_BYTES, SOCIAL_NETWORKS } from "@/lib/catalog";
import { cn } from "@/lib/cn";
import { deleteDocument, openDocument, saveDocument } from "@/lib/documents";
import { isMultiPage, newId } from "@/lib/site";
import type { ContactSettings, FooterSettings, LegalDocument, SocialNetwork } from "@/lib/types";
import { FilePill } from "./FilePill";
import { EditorActions } from "./SectionEditors";

/**
 * "Editar pie de página": WhatsApp, redes, dirección, horario, menú y documentos legales.
 * Reúne lo que antes era la sección "Contacto y WhatsApp". Trabaja sobre una copia y
 * muestra el pie en vivo; "Guardar" aplica todo (y guarda los PDF en el navegador).
 */
export function FooterEditor({ onDone }: { onDone: () => void }) {
  const { site, dispatch, showToast } = usePanel();
  const [contact, setContact] = useState<ContactSettings>(site.contact);
  const [footer, setFooter] = useState<FooterSettings>(site.footer);
  /** PDFs elegidos que aún no se guardan (por id de documento). */
  const [pending, setPending] = useState<Record<string, File>>({});
  const [fileErrors, setFileErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const setContactField = (patch: Partial<ContactSettings>) => setContact((current) => ({ ...current, ...patch }));
  const setDocument = (id: string, patch: Partial<LegalDocument>) =>
    setFooter((current) => ({ ...current, legal: current.legal.map((doc) => (doc.id === id ? { ...doc, ...patch } : doc)) }));

  const usedNetworks = contact.socials.map((social) => social.network);
  const freeNetwork = SOCIAL_NETWORKS.find((network) => !usedNetworks.includes(network.id))?.id ?? "web";
  const missingSuggestions = LEGAL_SUGGESTIONS.filter((title) => !footer.legal.some((doc) => doc.title === title));

  const choosePdf = (id: string, file: File) => {
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      setFileErrors((current) => ({ ...current, [id]: "Sube el documento en PDF." }));
      return;
    }
    if (file.size > MAX_PDF_BYTES) {
      setFileErrors((current) => ({ ...current, [id]: `El PDF pesa más de ${Math.round(MAX_PDF_BYTES / 1024 / 1024)} MB.` }));
      return;
    }
    setFileErrors((current) => ({ ...current, [id]: "" }));
    setPending((current) => ({ ...current, [id]: file }));
    setDocument(id, { fileName: file.name });
  };

  const viewPdf = (doc: LegalDocument) => {
    const file = pending[doc.id];
    if (!file) return void openDocument(doc.id);
    const url = URL.createObjectURL(file);
    window.open(url, "_blank", "noopener");
    window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
  };

  const save = async () => {
    setSaving(true);
    const cleanContact: ContactSettings = {
      ...contact,
      socials: contact.socials
        .map((social) => ({ ...social, url: social.url.trim() }))
        .filter((social) => social.url)
        .map((social) => ({ ...social, url: /^https?:\/\//.test(social.url) ? social.url : `https://${social.url}` })),
    };
    const cleanFooter: FooterSettings = {
      ...footer,
      legal: footer.legal.map((doc) => ({ ...doc, title: doc.title.trim() || "Documento" })),
    };
    // Archivos que ya no se usan: documentos quitados o sin PDF.
    const keep = new Set(cleanFooter.legal.filter((doc) => doc.fileName).map((doc) => doc.id));
    const unused = site.footer.legal.filter((doc) => doc.fileName && !keep.has(doc.id)).map((doc) => doc.id);
    try {
      await Promise.all([
        ...Object.entries(pending)
          .filter(([id]) => keep.has(id))
          .map(([id, file]) => saveDocument(id, file)),
        ...unused.map((id) => deleteDocument(id)),
      ]);
    } catch {
      setSaving(false);
      showToast("No pudimos guardar los PDF en este navegador");
      return;
    }
    const changedNumber = cleanContact.whatsapp.replace(/\D/g, "") !== site.contact.whatsapp.replace(/\D/g, "");
    dispatch({ type: "contacto", patch: { ...cleanContact, whatsappVerified: changedNumber ? false : cleanContact.whatsappVerified } });
    dispatch({ type: "pie", patch: cleanFooter });
    showToast("Pie de página actualizado");
    onDone();
  };

  return (
    <section
      id="pie-de-pagina"
      aria-label="Editar pie de página"
      className="animar-entrada flex scroll-mt-6 flex-col gap-5 rounded-xl border-2 border-verde bg-white p-5 font-sans text-gris-900"
    >
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="font-titulo text-xl font-semibold">Pie de página</h2>
        <span className="rounded bg-verde-claro px-2 py-0.5 text-xs text-verde">Editando</span>
        <p className="w-full text-xs text-gris-700">
          Aquí está todo tu contacto: lo ven tus clientes al final de cada página. Los cambios se ven abajo al instante.
        </p>
      </div>

      <div className="rounded-lg bg-gris-100 p-3">
        <SiteFooter site={{ ...site, contact, footer }} framed />
      </div>

      <Group title="WhatsApp" icon="whatsapp-logo">
        <div className="grid gap-x-4 gap-y-5 xl:grid-cols-2">
          <TextField
            label="WhatsApp de pedidos"
            inputMode="tel"
            value={contact.whatsapp}
            placeholder="+57 300 000 0000"
            onChange={(event) => setContactField({ whatsapp: event.target.value })}
            hint={
              site.contact.whatsappVerified && contact.whatsapp === site.contact.whatsapp
                ? "Número verificado."
                : "Lo verificas antes de publicar."
            }
          />
          <TextField
            label="Mensaje automático"
            value={contact.autoMessage}
            placeholder="¡Hola! Quiero hacer un pedido"
            onChange={(event) => setContactField({ autoMessage: event.target.value })}
            hint="Se escribe solo al tocar el botón."
          />
        </div>
        <Toggle
          label="Botón flotante de WhatsApp"
          checked={contact.floatingWhatsapp}
          onChange={(floatingWhatsapp) => setContactField({ floatingWhatsapp })}
        />
      </Group>

      <Group title="Redes sociales" icon="instagram" description="Elige la red y pega el enlace de tu perfil. En el pie se muestran como íconos.">
        {contact.socials.length > 0 && (
          <ul className="flex flex-col gap-3">
            {contact.socials.map((social, index) => {
              const network = getSocialNetwork(social.network);
              return (
                <li key={social.id} className="animar-entrada grid items-end gap-3 xl:grid-cols-[220px_minmax(0,1fr)_auto]">
                  <SelectField
                    label={`Red ${index + 1}`}
                    value={social.network}
                    searchable={false}
                    options={SOCIAL_NETWORKS.map((option) => ({ value: option.id, label: option.name, icon: option.icon }))}
                    onChange={(value) =>
                      setContactField({
                        socials: contact.socials.map((item) =>
                          item.id === social.id ? { ...item, network: value as SocialNetwork } : item,
                        ),
                      })
                    }
                  />
                  <TextField
                    label={`Enlace de ${network.name}`}
                    type="url"
                    inputMode="url"
                    value={social.url}
                    placeholder={network.placeholder}
                    onChange={(event) =>
                      setContactField({
                        socials: contact.socials.map((item) => (item.id === social.id ? { ...item, url: event.target.value } : item)),
                      })
                    }
                  />
                  <RemoveButton
                    label={`Quitar ${network.name}`}
                    onClick={() => setContactField({ socials: contact.socials.filter((item) => item.id !== social.id) })}
                  />
                </li>
              );
            })}
          </ul>
        )}
        <Pill
          className="self-start"
          onClick={() =>
            setContactField({ socials: [...contact.socials, { id: newId("red"), network: freeNetwork, url: "" }] })
          }
        >
          <Icon name="plus" className="size-4" />
          Agregar red social
        </Pill>
      </Group>

      <Group title="Dirección y horario" icon="map-pin">
        <div className="grid gap-x-4 gap-y-5 xl:grid-cols-2">
          <TextField
            label="Dirección o punto de entrega"
            value={contact.address}
            placeholder="Vereda La Esperanza, Bogotá"
            onChange={(event) => setContactField({ address: event.target.value })}
            hint="Opcional."
          />
          <TextField
            label="Horario de atención"
            value={contact.schedule}
            placeholder="Lunes a sábado, 8 a.m. a 5 p.m."
            onChange={(event) => setContactField({ schedule: event.target.value })}
          />
        </div>
        <Toggle label="Mostrar mapa en la página Contacto" checked={contact.showMap} onChange={(showMap) => setContactField({ showMap })} />
      </Group>

      {isMultiPage(site) && (
        <Group title="Menú" icon="squares-four">
          <Toggle
            label="Mostrar las páginas del menú en el pie"
            checked={footer.showMenu}
            onChange={(showMenu) => setFooter((current) => ({ ...current, showMenu }))}
          />
        </Group>
      )}

      <Group
        title="Documentos legales"
        icon="file-pdf"
        description="Sube un PDF por documento. Solo se muestran en el pie los que tienen archivo, y se abren en una pestaña nueva."
      >
        {footer.legal.length > 0 && (
          <ul className="flex flex-col gap-3">
            {footer.legal.map((doc) => (
              <li key={doc.id} className="animar-entrada flex flex-col gap-2 rounded-lg border border-gris-150 p-3">
                <div className="grid items-end gap-3 xl:grid-cols-[minmax(0,1fr)_auto_auto]">
                  <TextField
                    label="Nombre del documento"
                    value={doc.title}
                    maxLength={60}
                    onChange={(event) => setDocument(doc.id, { title: event.target.value })}
                  />
                  <FilePill accept="application/pdf,.pdf" variant="oscura" className="h-12 justify-center px-4" onFile={(file) => choosePdf(doc.id, file)}>
                    <Icon name="upload-simple" className="size-4" />
                    {doc.fileName ? "Cambiar PDF" : "Subir PDF"}
                  </FilePill>
                  <RemoveButton
                    label={`Quitar ${doc.title || "documento"}`}
                    onClick={() => {
                      setFooter((current) => ({ ...current, legal: current.legal.filter((item) => item.id !== doc.id) }));
                      setPending(({ [doc.id]: _removed, ...rest }) => {
                        void _removed;
                        return rest;
                      });
                    }}
                  />
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  {doc.fileName ? (
                    <>
                      <span className="inline-flex min-w-0 items-center gap-1.5 text-gris-700">
                        <Icon name="file-pdf" className="size-4 shrink-0 text-verde" />
                        <span className="truncate">{doc.fileName}</span>
                      </span>
                      <button type="button" onClick={() => viewPdf(doc)} className="font-semibold text-verde underline-offset-2 hover:underline">
                        Ver
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setDocument(doc.id, { fileName: "" });
                          setPending(({ [doc.id]: _removed, ...rest }) => {
                            void _removed;
                            return rest;
                          });
                        }}
                        className="font-semibold text-gris-700 underline-offset-2 hover:underline"
                      >
                        Quitar archivo
                      </button>
                    </>
                  ) : (
                    <span className="text-gris-500">Sin PDF: no aparece en tu página.</span>
                  )}
                  {fileErrors[doc.id] && (
                    <span role="alert" className="text-peligro">
                      {fileErrors[doc.id]}
                    </span>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
        <div className="flex flex-wrap gap-2">
          {missingSuggestions.map((title) => (
            <Pill
              key={title}
              onClick={() => setFooter((current) => ({ ...current, legal: [...current.legal, { id: newId("doc"), title, fileName: "" }] }))}
            >
              <Icon name="plus" className="size-4" />
              {title}
            </Pill>
          ))}
          <Pill
            onClick={() =>
              setFooter((current) => ({ ...current, legal: [...current.legal, { id: newId("doc"), title: "", fileName: "" }] }))
            }
          >
            <Icon name="plus" className="size-4" />
            Otro documento
          </Pill>
        </div>
      </Group>

      <EditorActions onCancel={onDone} onSave={() => void save()} saveLabel={saving ? "Guardando…" : "Guardar"} />
    </section>
  );
}

function Group({
  title,
  icon,
  description,
  children,
}: {
  title: string;
  icon: Parameters<typeof Icon>[0]["name"];
  description?: string;
  children: ReactNode;
}) {
  return (
    <fieldset className="flex flex-col gap-4 border-t border-gris-150 pt-5">
      <legend className="sr-only">{title}</legend>
      <div className="flex flex-col gap-1">
        <p aria-hidden="true" className="flex items-center gap-2 text-sm font-semibold">
          <Icon name={icon} className="size-4 text-verde" />
          {title}
        </p>
        {description && <p className="text-xs text-gris-700">{description}</p>}
      </div>
      {children}
    </fieldset>
  );
}

function RemoveButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className={cn(
        "grid size-12 shrink-0 place-items-center rounded-lg border border-gris-300 bg-white text-gris-700 transition-colors",
        "hover:border-peligro hover:text-peligro focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-verde",
      )}
    >
      <Icon name="trash" className="size-[18px]" />
    </button>
  );
}
