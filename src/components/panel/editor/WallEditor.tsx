"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { PageTitle, type Crumb } from "@/components/panel/PanelUi";
import { SiteFooter } from "@/components/site/SiteFooter";
import { Icon, type IconName } from "@/components/ui/Icon";
import { usePanel } from "@/components/panel/PanelProvider";
import {
  ContactContent,
  ExtraContent,
  wallPill,
  PracticesContent,
  ProductsLayout,
  ProductTile,
  SectionCard,
  ServiceRow,
  StoryContent,
  type StoryPart,
  WallProfile,
  WallTabs,
  WallTheme,
  rowCatalog,
} from "@/components/site/Wall";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Pill } from "@/components/ui/Pill";
import { Tag } from "@/components/ui/Tag";
import { cn } from "@/lib/cn";
import { readImage } from "@/lib/image";
import {
  createExtraSection,
  findSection,
  homePage,
  isMultiPage,
  productLimit,
  productsForPage,
  sectionsForPage,
  showsWhatsapp,
  siteCrumbs,
  siteName,
} from "@/lib/site";
import { CartButton } from "@/components/site/Cart";
import { CatalogEmpty, CatalogToolbar, useCatalog } from "@/components/site/Catalog";
import type { Product, Section, Site, SitePage } from "@/lib/types";
import { EditorAside } from "./EditorAside";
import { AddPageModal, AddSectionModal, ConfirmRemoveModal, EditProfileModal } from "./EditorModals";
import { FilePill } from "./FilePill";
import { FooterEditor } from "./FooterEditor";
import { NewProductTile, PracticesEditor, ProductsEditor } from "./SectionEditors";
import { editsInModal, SectionEditModal, type SectionModalTarget } from "./SectionModals";
import { SortSectionsModal } from "./SortSectionsModal";

const CORE_SECTIONS: Section["type"][] = ["historia", "productos", "practicas", "contacto"];

/** Lo que se va a quitar, mientras se confirma. */
type RemoveTarget = { kind: "seccion"; section: Section } | { kind: "pagina"; page: SitePage };

type Device = "computador" | "tablet" | "celular";

/** Vistas del editor para los tres tipos de sitio (Tablet no está en el Figma; se pidió para revisar el diseño a 768 px). */
const DEVICES: { id: Device; label: string; icon: IconName }[] = [
  { id: "computador", label: "Computador", icon: "monitor" },
  { id: "tablet", label: "Tablet", icon: "device-tablet" },
  { id: "celular", label: "Celular", icon: "device-mobile" },
];

/**
 * Editor tipo muro: la página del comercio tal como la verán sus clientes,
 * con "Editar" en cada parte, como al actualizar un perfil en una red social.
 */
export function WallEditor({ editar }: { editar: string | null }) {
  const router = useRouter();
  const { site, dispatch, saveNow, showToast } = usePanel();
  const [chosenDevice, setDevice] = useState<Device>("computador");
  const devices = DEVICES;
  const device = chosenDevice;
  const [activePageId, setActivePageId] = useState(() => homePage(site).id);
  const [editingId, setEditingId] = useState<string | null>(() =>
    editar === "practicas" ? (findSection(site, "practicas")?.id ?? null) : null,
  );
  const [profileOpen, setProfileOpen] = useState(editar === "perfil");
  const [sectionModal, setSectionModal] = useState(false);
  const [pageModal, setPageModal] = useState(false);
  const [scrollTo, setScrollTo] = useState<string | null>(editingId);
  const [footerEditing, setFooterEditing] = useState(false);
  const [removing, setRemoving] = useState<RemoveTarget | null>(null);
  const [modal, setModal] = useState<SectionModalTarget | null>(null);
  const [sortOpen, setSortOpen] = useState(false);
  const [dragId, setDragId] = useState<string | null>(null);

  // Al venir de "Huella verde" o al agregar una sección, se lleva la vista a esa sección.
  useEffect(() => {
    if (!scrollTo) return;
    const element = document.getElementById(scrollTo);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    element?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  }, [scrollTo]);

  // En el editor se ven todas las páginas; las ocultas del menú aparecen atenuadas.
  const pages = site.pages;
  const multiPage = isMultiPage(site);
  const activePage: SitePage = multiPage ? (site.pages.find((page) => page.id === activePageId) ?? homePage(site)) : homePage(site);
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
    setFooterEditing(false);
    setScrollTo(id);
  };

  /** Editar: en ventana (historia, reseñas, preguntas…) o dentro del muro (productos y prácticas). */
  const edit = (section: Section) => {
    if (editsInModal(section)) {
      setEditingId(null);
      setModal({ section });
    } else startEditing(section.id);
  };

  /** Sube o baja una sección entre las de esta página. */
  const moveSection = (id: string, offset: number) => {
    const ids = sections.map((section) => section.id);
    const from = ids.indexOf(id);
    const to = from + offset;
    if (from < 0 || to < 0 || to >= ids.length) return;
    ids.splice(to, 0, ...ids.splice(from, 1));
    dispatch({ type: "ordenar-secciones", ids });
  };

  const editFooter = () => {
    setEditingId(null);
    setFooterEditing(true);
    // Un id nuevo cada vez para que el efecto vuelva a desplazar la vista.
    setScrollTo(null);
    window.requestAnimationFrame(() => setScrollTo("pie-de-pagina"));
  };

  const confirmRemove = () => {
    if (!removing) return;
    if (removing.kind === "seccion") {
      dispatch({ type: "quitar-seccion", id: removing.section.id });
      if (editingId === removing.section.id) setEditingId(null);
      showToast(`Sección “${removing.section.title}” quitada`);
    } else {
      dispatch({ type: "quitar-pagina", id: removing.page.id });
      setActivePageId(homePage(site).id);
      setEditingId(null);
      showToast(`Página “${removing.page.name}” quitada`);
    }
    setRemoving(null);
  };

  const editingSection = editingId ? site.sections.find((section) => section.id === editingId) : undefined;
  let crumbs: Crumb[];
  if (editar === "perfil") {
    crumbs = [{ label: "Mi perfil" }];
  } else if (editar === "practicas") {
    crumbs = [{ label: "Huella verde" }, ...(editingSection ? [{ label: editingSection.title }] : [])];
  } else {
    // Las pestañas del menú no se suman a las migas: se ven en el propio muro.
    crumbs = siteCrumbs(site).map((crumb, index) => (index === 1 ? { label: crumb.label } : crumb));
    if (profileOpen) crumbs.push({ label: "Editar perfil" });
    else if (footerEditing) crumbs.push({ label: "Editando: Pie de página" });
    else if (editingSection) crumbs.push({ label: `Editando: ${editingSection.title}` });
  }

  return (
    <div className="flex  flex-col gap-6">
      <PageTitle
        breadcrumbs={crumbs}
        title={siteName(site)}
        description="Toca “Editar” en cualquier parte de tu sitio para cambiarlo, como cuando actualizas tu perfil en una red social. Lo que ves es lo que verán tus clientes."
        actions={
          <>
            <div role="group" aria-label="Ver como" className="flex gap-2">
              {devices.map((option) => (
                <Pill
                  key={option.id}
                  variant={device === option.id ? "oscura" : "blanca"}
                  aria-pressed={device === option.id}
                  onClick={() => setDevice(option.id)}
                  className="animar-seleccion"
                >
                  <Icon name={option.icon} className="size-4" />
                  {option.label}
                </Pill>
              ))}
            </div>
            <Button variant="secundario" icon="floppy-disk" onClick={saveNow}>
              Guardar borrador
            </Button>
            <ButtonLink href="/admin/publicar" icon="rocket-launch">
              Publicar cambios
            </ButtonLink>
          </>
        }
      />

      <div className="grid grid-cols-[minmax(0,1fr)_300px] items-start gap-6 xl:grid-cols-[minmax(0,1fr)_312px]">
        {/*
          La vista del sitio tiene su propio desplazamiento: con el cursor encima se recorre solo
          la página del comercio; fuera de ella (en los controles) se desplaza toda la pantalla.
          Queda fija arriba mientras se baja por los controles.
        */}
        <div
          data-vista-sitio
          className={cn(
            "sticky top-4 h-[calc(100dvh-2rem)] overflow-y-auto overscroll-contain rounded-xl transition-[background-color,padding] duration-500 ease-out [scrollbar-gutter:stable] [scrollbar-width:thin]",
            device !== "computador" && "bg-gris-150 px-4 py-8",
          )}
        >
          <WallTheme
            site={site}
            className={cn(
              "mx-auto flex w-full flex-col gap-(--site-section-gap) transition-[max-width,padding,border-radius,box-shadow] duration-500 ease-[cubic-bezier(0.2,0.7,0.2,1)]",
              // En computador se ve con el ancho de la disposición, como en la página publicada.
              device === "computador" && "max-w-(--site-max-width)",
              device === "tablet" && "max-w-[768px] overflow-hidden rounded-[24px] border-[10px] border-gris-900 bg-site-background p-3 shadow-xl",
              device === "celular" && "max-w-[390px] overflow-hidden rounded-[30px] border-8 border-gris-900 bg-site-background p-2 shadow-xl",
            )}
          >
            <WallProfile
              site={site}
              whatsapp={showsWhatsapp(site)}
              // coverAction={
              //   <FilePill
              //     className="shadow-sm"
              //     onFile={async (file) => {
              //       dispatch({ type: "perfil", patch: { coverImage: await readImage(file, 1600) } });
              //       showToast("Portada actualizada");
              //     }}
              //   >
              //     <Icon name="upload-simple" className="size-4" />
              //     Cambiar portada
              //   </FilePill>
              // }
              profileAction={
                <Pill variant="gris" className="self-end" onClick={() => setProfileOpen(true)}>
                  <Icon name="pencil-simple" className="size-4" />
                  Editar perfil
                </Pill>
              }
            />

            {multiPage && (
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
                    className={cn(className, "inline-flex items-center gap-[0.4em]", !page.showInMenu && "opacity-55")}
                  >
                    {!page.showInMenu && <Icon name="eye-slash" className="size-[0.9em]" />}
                    {page.name}
                    {!page.showInMenu && <span className="sr-only"> (oculta del menú)</span>}
                  </button>
                )}
                action={
                  <>
                    {site.siteType === "tienda" && <CartButton count={0} onClick={() => showToast("Así verán tus clientes el carrito")} />}
                    <Pill className="shrink-0" onClick={() => setPageModal(true)}>
                      <Icon name="plus" className="size-4" />
                      Agregar página
                    </Pill>
                  </>
                }
              />
            )}

            {multiPage && activePage.starter !== "inicio" && (
              <PageBar
                page={activePage}
                onToggle={() => {
                  dispatch({ type: "pagina", id: activePage.id, patch: { showInMenu: !activePage.showInMenu } });
                  showToast(activePage.showInMenu ? `“${activePage.name}” ya no aparece en el menú` : `“${activePage.name}” vuelve al menú`);
                }}
                onRemove={() => setRemoving({ kind: "pagina", page: activePage })}
              />
            )}

            {multiPage && activePage.starter === "contacto" && <ContactPageCard onEdit={editFooter} />}

            <div className="flex items-stretch gap-3">
              <AddSectionBar onClick={() => setSectionModal(true)} />
              {sections.length > 1 && (
                <Pill className="shrink-0 self-center" onClick={() => setSortOpen(true)}>
                  <Icon name="arrows-down-up" className="size-4" />
                  Ordenar secciones
                </Pill>
              )}
            </div>

            {sections.length === 0 && activePage.starter !== "contacto" && (
              <p className="rounded-xl border border-dashed border-gris-500 bg-white p-8 text-center text-sm text-gris-700">
                Esta página está vacía. Agrega una sección para empezar.
              </p>
            )}

            {sections.map((section, index) => (
              <EditableSection
                key={section.id}
                index={index}
                section={section}
                page={activePage}
                editing={editingId === section.id}
                first={index === 0}
                last={index === sections.length - 1}
                dragging={dragId === section.id}
                onEdit={() => edit(section)}
                onEditPart={(part) => setModal({ section, part })}
                onMove={(offset) => moveSection(section.id, offset)}
                onDragStart={() => setDragId(section.id)}
                onDragEnd={() => setDragId(null)}
                onDrop={() => {
                  if (dragId && dragId !== section.id) {
                    const ids = sections.map((item) => item.id);
                    moveSection(dragId, ids.indexOf(section.id) - ids.indexOf(dragId));
                  }
                  setDragId(null);
                }}
                onDone={stopEditing}
                onRemove={() => setRemoving({ kind: "seccion", section })}
              />
            ))}
            {footerEditing ? (
              <FooterEditor onDone={() => setFooterEditing(false)} />
            ) : (
              <div id="pie-de-pagina" className="scroll-mt-6">
                <SiteFooter
                  site={site}
                  framed
                  action={
                    <Pill onClick={editFooter}>
                      <Icon name="pencil-simple" className="size-4" />
                      Editar pie de página
                    </Pill>
                  }
                />
              </div>
            )}
          </WallTheme>
        </div>

        <EditorAside onEditFooter={editFooter} />
      </div>

      <EditProfileModal open={profileOpen} onClose={closeProfile} />
      <ConfirmRemoveModal
        target={
          removing?.kind === "seccion"
            ? { kind: "seccion", name: removing.section.title }
            : removing?.kind === "pagina"
              ? {
                  kind: "pagina",
                  name: removing.page.name,
                  detail: "La página y las secciones que agregaste en ella desaparecen de tu web. Si solo quieres sacarla del menú un tiempo, mejor ocúltala.",
                }
              : null
        }
        onCancel={() => setRemoving(null)}
        onConfirm={confirmRemove}
      />
      <AddSectionModal
        open={sectionModal}
        onClose={() => setSectionModal(false)}
        onAdd={(type) => {
          const section = createExtraSection(type, activePage.id, site);
          dispatch({ type: "agregar-seccion", section });
          setSectionModal(false);
          setScrollTo(section.id);
          // Se abre su ventana para llenarla de una vez.
          if (editsInModal(section)) setModal({ section });
          showToast(`Sección “${section.title}” agregada`);
        }}
      />
      <SectionEditModal target={modal} onClose={() => setModal(null)} />
      <SortSectionsModal open={sortOpen} sections={sections} onClose={() => setSortOpen(false)} />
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
      className="group flex flex-1 items-center justify-center gap-2 rounded-xl border border-dashed border-gris-500 bg-gris-100 px-4 py-3.5 font-sans text-sm font-semibold text-gris-700 transition-[color,border-color,background-color] duration-200 hover:border-verde hover:bg-white hover:text-verde focus-visible:outline-2 focus-visible:outline-verde"
    >
      <Icon name="plus" className="size-4 transition-transform duration-300 group-hover:rotate-90" />
      Agregar sección: Galería, Reseñas, Preguntas, Video
    </button>
  );
}

function EditableSection({
  index,
  section,
  page,
  editing,
  first,
  last,
  dragging,
  onEdit,
  onEditPart,
  onMove,
  onDragStart,
  onDragEnd,
  onDrop,
  onDone,
  onRemove,
}: {
  index: number;
  section: Section;
  page: SitePage;
  editing: boolean;
  first: boolean;
  last: boolean;
  dragging: boolean;
  onEdit: () => void;
  onEditPart: (part: StoryPart) => void;
  onMove: (offset: number) => void;
  onDragStart: () => void;
  onDragEnd: () => void;
  onDrop: () => void;
  onDone: () => void;
  onRemove: () => void;
}) {
  const { site, dispatch } = usePanel();
  const [armed, setArmed] = useState(false);
  const products = productsForPage(site, page);
  const published = site.products.filter((product) => product.visible).length;
  const limit = productLimit(site);
  // Las secciones agregadas se pueden quitar; las principales solo ocultar.
  const removable = !CORE_SECTIONS.includes(section.type);
  const toggleVisible = () => dispatch({ type: "seccion", id: section.id, patch: { visible: !section.visible } });

  const square =
    "grid size-[2.25em] place-items-center rounded-full border border-site-border bg-site-surface text-site-text transition-colors hover:bg-site-soft focus-visible:outline-2 focus-visible:outline-verde disabled:cursor-not-allowed disabled:opacity-40";
  const grip = (
    <button
      type="button"
      aria-label={`Mover ${section.title}. Arrastra o usa las flechas arriba y abajo.`}
      onPointerDown={() => setArmed(true)}
      onPointerUp={() => setArmed(false)}
      onKeyDown={(event) => {
        if (event.key === "ArrowUp" || event.key === "ArrowDown") {
          event.preventDefault();
          onMove(event.key === "ArrowUp" ? -1 : 1);
        }
      }}
      className="grid size-[2em] cursor-grab place-items-center rounded-md text-site-muted transition-colors hover:bg-site-soft focus-visible:outline-2 focus-visible:outline-verde active:cursor-grabbing"
    >
      <Icon name="dots-six" className="size-[1.2em]" />
    </button>
  );
  const arrows = (
    <>
      <button type="button" aria-label={`Subir ${section.title}`} disabled={first} onClick={() => onMove(-1)} className={square}>
        <Icon name="arrow-up" className="size-[0.9em]" />
      </button>
      <button type="button" aria-label={`Bajar ${section.title}`} disabled={last} onClick={() => onMove(1)} className={square}>
        <Icon name="arrow-down" className="size-[0.9em]" />
      </button>
    </>
  );
  const editButton = (
    <Pill onClick={onEdit} aria-label={`Editar ${section.title}`}>
      <Icon name="pencil-simple" className="size-4" />
      Editar
    </Pill>
  );
  const remove = removable && (
    <Pill onClick={onRemove} aria-label={`Quitar ${section.title}`} className="hover:border-peligro hover:text-peligro">
      <Icon name="trash" className="size-4" />
      Quitar
    </Pill>
  );

  // Arrastrar solo empieza desde el asa (así se puede seleccionar texto dentro de la sección).
  const dragProps = {
    draggable: armed,
    onDragStart: (event: React.DragEvent) => {
      event.dataTransfer.effectAllowed = "move";
      onDragStart();
    },
    onDragEnd: () => {
      setArmed(false);
      onDragEnd();
    },
    onDragOver: (event: React.DragEvent) => event.preventDefault(),
    onDrop,
  };

  // Oculta: una fila punteada con "Mostrar" y "Editar" (3.11 / 2.3 del Figma).
  if (!section.visible && !editing) {
    return (
      <div
        id={section.id}
        {...dragProps}
        className={cn(
          "flex scroll-mt-6 flex-wrap items-center gap-[0.75em] rounded-xl border border-dashed border-site-border bg-site-surface/60 px-[1.25em] py-[0.75em] font-sans transition-opacity",
          dragging && "opacity-40",
        )}
      >
        {grip}
        <p className="mr-auto text-[0.9em] text-site-muted">
          <strong className="font-semibold text-site-text">{section.title}</strong> · Sección oculta, tus clientes no la ven
        </p>
        <Pill onClick={toggleVisible} aria-label={`Mostrar ${section.title}`}>
          <Icon name="eye" className="size-4" />
          Mostrar
        </Pill>
        {editButton}
        {remove}
      </div>
    );
  }

  const meta = editing ? (
    <Tag>Editando</Tag>
  ) : section.type === "productos" ? (
    <span className="font-sans text-xs text-gris-700">{published} publicados</span>
  ) : null;

  const actions = (
    <>
      {!editing && arrows}
      <Pill onClick={toggleVisible} aria-label={`Ocultar ${section.title}`}>
        <Icon name="eye-slash" className="size-4" />
        Ocultar
      </Pill>
      {!editing && editButton}
      {remove}
    </>
  );

  let body: React.ReactNode;
  if (editing) {
    body = (
      <div className="animar-entrada flex flex-col gap-5 font-sans text-gris-900">
        {section.type === "productos" && <ProductsEditor section={section} onDone={onDone} />}
        {section.type === "practicas" && <PracticesEditor section={section} onDone={onDone} />}
      </div>
    );
  } else if (section.type === "historia") {
    body = <StoryContent section={section} onEditPart={onEditPart} />;
  } else if (section.type === "productos") {
    const canAdd = limit === null || site.products.length < limit;
    body =
      isMultiPage(site) && page.starter === "productos" ? (
        <EditorCatalog site={site} products={products} canAdd={canAdd} />
      ) : (
        <EditorProducts site={site} products={products} canAdd={canAdd} />
      );
  } else if (section.type === "practicas") {
    body = <PracticesContent site={site} />;
  } else {
    body = <ExtraContent section={section} editor />;
  }

  return (
    <div {...dragProps} className={cn("transition-opacity", dragging && "opacity-40")}>
      <SectionCard
        id={section.id}
        title={
          <span className="flex items-center gap-[0.4em]">
            {!editing && grip}
            {section.title}
          </span>
        }
        label={section.title}
        meta={meta}
        actions={actions}
        editing={editing}
        index={index}
      >
        {body}
      </SectionCard>
    </div>
  );
}

function EditorProducts({ site, products, canAdd }: { site: Site; products: Product[]; canAdd: boolean }) {
  return (
    <ProductsLayout
      site={site}
      leading={rowCatalog(site) || !canAdd ? undefined : <NewProductTile />}
      items={products.map((product) => ({
        product,
        node: rowCatalog(site) ? <ServiceRow site={site} product={product} /> : <ProductTile site={site} product={product} />,
      }))}
    />
  );
}

/** Pestaña Productos en el editor: el mismo buscador, orden y categorías que verán los clientes. */
function EditorCatalog({ site, products, canAdd }: { site: Site; products: Product[]; canAdd: boolean }) {
  const catalog = useCatalog(site, products);
  return (
    <>
      <CatalogToolbar site={site} catalog={catalog} />
      {catalog.filtered.length === 0 && products.length > 0 ? (
        <CatalogEmpty
          onReset={() => {
            catalog.setQuery("");
            catalog.setCategoryId("");
          }}
        />
      ) : (
        <EditorProducts site={site} products={catalog.filtered} canAdd={canAdd} />
      )}
    </>
  );
}

/** Barra de la pestaña activa (web y tienda): mostrarla u ocultarla del menú, o quitarla. */
function PageBar({ page, onToggle, onRemove }: { page: SitePage; onToggle: () => void; onRemove: () => void }) {
  return (
    <div className="animar-entrada flex flex-wrap items-center gap-3 rounded-xl border border-gris-300 bg-white px-4 py-2.5 font-sans">
      <p className="mr-auto flex items-center gap-2 text-sm text-gris-700">
        <Icon name={page.showInMenu ? "eye" : "eye-slash"} className="size-4" />
        Página <strong className="font-semibold text-gris-900">{page.name}</strong>
        {page.showInMenu ? "· visible en el menú" : "· oculta del menú"}
      </p>
      <Pill onClick={onToggle}>
        <Icon name={page.showInMenu ? "eye-slash" : "eye"} className="size-4" />
        {page.showInMenu ? "Ocultar del menú" : "Mostrar en el menú"}
      </Pill>
      <Pill onClick={onRemove} className="hover:border-peligro hover:text-peligro">
        <Icon name="trash" className="size-4" />
        Quitar página
      </Pill>
    </div>
  );
}

/** La pestaña Contacto muestra lo que se edita en el pie de página. */
function ContactPageCard({ onEdit }: { onEdit: () => void }) {
  const { site } = usePanel();
  return (
    <SectionCard
      title="Contacto"
      meta={<span className={cn(wallPill, "text-[0.75em] font-normal text-site-muted")}>Se edita en el pie de página</span>}
      actions={
        <Pill onClick={onEdit}>
          <Icon name="pencil-simple" className="size-4" />
          Editar contacto
        </Pill>
      }
    >
      <ContactContent site={site} whatsapp={showsWhatsapp(site)} />
    </SectionCard>
  );
}
