"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { PageTitle } from "@/components/panel/PanelUi";
import { usePanel } from "@/components/panel/PanelProvider";
import {
  ContactContent,
  ExtraContent,
  PracticesContent,
  ProductsLayout,
  ProductTile,
  SectionCard,
  ServiceRow,
  StoryContent,
  WallProfile,
  WallTabs,
  WallTheme,
} from "@/components/site/Wall";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Pill } from "@/components/ui/Pill";
import { Tag } from "@/components/ui/Tag";
import { cn } from "@/lib/cn";
import { readImage } from "@/lib/image";
import { createExtraSection, findSection, homePage, menuPages, productsForPage, sectionsForPage } from "@/lib/site";
import type { Section, SitePage } from "@/lib/types";
import { EditorAside } from "./EditorAside";
import { AddPageModal, AddSectionModal, EditProfileModal } from "./EditorModals";
import { FilePill } from "./FilePill";
import { ContactEditor, ExtraEditor, NewProductTile, PracticesEditor, ProductsEditor, StoryEditor } from "./SectionEditors";

type Device = "computador" | "celular";

/**
 * Editor tipo muro: la página del comercio tal como la verán sus clientes,
 * con "Editar" en cada parte, como al actualizar un perfil en una red social.
 */
export function WallEditor({ editar }: { editar: string | null }) {
  const router = useRouter();
  const { site, dispatch, saveNow, showToast } = usePanel();
  const [device, setDevice] = useState<Device>("computador");
  const [activePageId, setActivePageId] = useState(() => homePage(site).id);
  const [editingId, setEditingId] = useState<string | null>(() =>
    editar === "practicas" ? (findSection(site, "practicas")?.id ?? null) : null,
  );
  const [profileOpen, setProfileOpen] = useState(editar === "perfil");
  const [sectionModal, setSectionModal] = useState(false);
  const [pageModal, setPageModal] = useState(false);
  const [scrollTo, setScrollTo] = useState<string | null>(editingId);

  // Al venir de "Huella verde" o al agregar una sección, se lleva la vista a esa sección.
  useEffect(() => {
    if (!scrollTo) return;
    const element = document.getElementById(scrollTo);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    element?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  }, [scrollTo]);

  const pages = menuPages(site);
  const activePage: SitePage =
    site.siteType === "web" ? (site.pages.find((page) => page.id === activePageId) ?? homePage(site)) : homePage(site);
  const sections = sectionsForPage(site, activePage);

  const closeProfile = () => {
    setProfileOpen(false);
    if (editar === "perfil") router.replace("/admin/editor", { scroll: false });
  };

  const stopEditing = () => {
    setEditingId(null);
    if (editar === "practicas") router.replace("/admin/editor", { scroll: false });
  };

  const startEditing = (id: string) => {
    setEditingId(id);
    setScrollTo(id);
  };

  return (
    <div className="flex max-w-[1305px] flex-col gap-6">
      <PageTitle
        title="Mi página"
        description="Toca “Editar” en cualquier parte de tu página para cambiarla, como cuando actualizas tu perfil en una red social. Lo que ves es lo que verán tus clientes."
        actions={
          <>
            <div role="group" aria-label="Ver como" className="flex gap-3">
              {(["computador", "celular"] as const).map((option) => (
                <Pill
                  key={option}
                  variant={device === option ? "oscura" : "blanca"}
                  aria-pressed={device === option}
                  onClick={() => setDevice(option)}
                >
                  {option === "computador" ? "Computador" : "Celular"}
                </Pill>
              ))}
            </div>
            <Button variant="secundario" onClick={saveNow}>
              Guardar borrador
            </Button>
            <ButtonLink href="/admin/publicar">Publicar cambios</ButtonLink>
          </>
        }
      />

      <div className="grid grid-cols-[minmax(0,1fr)_300px] items-start gap-6 xl:grid-cols-[minmax(0,1fr)_312px]">
        <div className={cn(device === "celular" && "flex justify-center rounded-xl bg-gris-150 py-8")}>
          <WallTheme
            site={site}
            className={cn(
              "flex flex-col gap-4",
              device === "celular" && "w-[390px] overflow-hidden rounded-[28px] border-8 border-gris-900 bg-site-background p-2 shadow-xl",
            )}
          >
            <WallProfile
              site={site}
              coverAction={
                <FilePill
                  onFile={async (file) => {
                    dispatch({ type: "perfil", patch: { coverImage: await readImage(file, 1600) } });
                    showToast("Portada actualizada");
                  }}
                >
                  Cambiar portada
                </FilePill>
              }
              profileAction={
                <Pill variant="gris" className="self-end" onClick={() => setProfileOpen(true)}>
                  Editar perfil
                </Pill>
              }
            />

            {site.siteType === "web" && (
              <WallTabs
                pages={pages}
                activeId={activePage.id}
                renderTab={(page, active, className) => (
                  <button
                    key={page.id}
                    type="button"
                    aria-current={active ? "page" : undefined}
                    onClick={() => {
                      setActivePageId(page.id);
                      setEditingId(null);
                    }}
                    className={className}
                  >
                    {page.name}
                  </button>
                )}
                action={
                  <Pill className="shrink-0" onClick={() => setPageModal(true)}>
                    + Agregar página
                  </Pill>
                }
              />
            )}

            {sections.length === 0 && (
              <p className="rounded-xl border border-dashed border-gris-500 bg-white p-8 text-center text-sm text-gris-700">
                Esta página está vacía. Agrega una sección para empezar.
              </p>
            )}

            {sections.map((section, index) => (
              <div key={section.id} className="contents">
                <EditableSection
                  section={section}
                  page={activePage}
                  editing={editingId === section.id}
                  onEdit={() => startEditing(section.id)}
                  onDone={stopEditing}
                />
                {index === 0 && <AddSectionBar onClick={() => setSectionModal(true)} />}
              </div>
            ))}
            {sections.length === 0 && <AddSectionBar onClick={() => setSectionModal(true)} />}
          </WallTheme>
        </div>

        <EditorAside />
      </div>

      <EditProfileModal open={profileOpen} onClose={closeProfile} />
      <AddSectionModal
        open={sectionModal}
        onClose={() => setSectionModal(false)}
        onAdd={(type) => {
          const section = createExtraSection(type, activePage.id);
          dispatch({ type: "agregar-seccion", section });
          setSectionModal(false);
          startEditing(section.id);
          showToast(`Sección “${section.title}” agregada`);
        }}
      />
      <AddPageModal
        open={pageModal}
        onClose={() => setPageModal(false)}
        onCreate={(page) => {
          dispatch({ type: "agregar-pagina", page });
          setPageModal(false);
          setActivePageId(page.id);
          setEditingId(null);
          showToast(`Página “${page.name}” creada`);
        }}
      />
    </div>
  );
}

function AddSectionBar({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded-xl border border-dashed border-gris-500 bg-gris-100 px-4 py-3.5 font-sans text-sm font-semibold text-gris-700 transition-colors hover:border-verde hover:text-verde focus-visible:outline-2 focus-visible:outline-verde"
    >
      + Agregar sección: Galería, Reseñas, Preguntas, Video
    </button>
  );
}

function EditableSection({
  section,
  page,
  editing,
  onEdit,
  onDone,
}: {
  section: Section;
  page: SitePage;
  editing: boolean;
  onEdit: () => void;
  onDone: () => void;
}) {
  const { site, dispatch } = usePanel();
  const products = productsForPage(site, page);
  const published = site.products.filter((product) => product.visible).length;

  const meta = editing ? (
    <Tag>Editando</Tag>
  ) : !section.visible ? (
    <Tag icon={false}>Oculta para tus clientes</Tag>
  ) : section.type === "productos" ? (
    <span className="font-sans text-xs text-gris-700">{published} publicados</span>
  ) : null;

  const actions = editing ? (
    <Pill onClick={() => dispatch({ type: "seccion", id: section.id, patch: { visible: !section.visible } })}>
      {section.visible ? "Ocultar sección" : "Mostrar sección"}
    </Pill>
  ) : (
    <Pill onClick={onEdit} aria-label={`Editar ${section.title}`}>
      Editar
    </Pill>
  );

  let body: React.ReactNode;
  if (editing) {
    body = (
      <div className="flex flex-col gap-5 font-sans text-gris-900">
        {section.type === "historia" && <StoryEditor section={section} onDone={onDone} />}
        {section.type === "productos" && <ProductsEditor section={section} onDone={onDone} />}
        {section.type === "practicas" && <PracticesEditor section={section} onDone={onDone} />}
        {section.type === "contacto" && <ContactEditor onDone={onDone} />}
        {!["historia", "productos", "practicas", "contacto"].includes(section.type) && (
          <ExtraEditor section={section} onDone={onDone} />
        )}
      </div>
    );
  } else if (section.type === "historia") {
    body = <StoryContent section={section} />;
  } else if (section.type === "productos") {
    body = (
      <ProductsLayout
        site={site}
        leading={site.template === "servicios" ? undefined : <NewProductTile />}
        items={products.map((product) => ({
          product,
          node: site.template === "servicios" ? <ServiceRow site={site} product={product} /> : <ProductTile site={site} product={product} />,
        }))}
      />
    );
  } else if (section.type === "practicas") {
    body = <PracticesContent site={site} />;
  } else if (section.type === "contacto") {
    body = <ContactContent site={site} />;
  } else {
    body = <ExtraContent section={section} />;
  }

  return (
    <SectionCard id={section.id} title={section.title} meta={meta} actions={actions} editing={editing} muted={!section.visible && !editing}>
      {body}
    </SectionCard>
  );
}
