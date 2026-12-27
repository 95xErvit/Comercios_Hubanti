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
  WallProfile,
  WallTabs,
  WallTheme,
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
import { ExtraEditor, NewProductTile, PracticesEditor, ProductsEditor, StoryEditor } from "./SectionEditors";

const CORE_SECTIONS: Section["type"][] = ["historia", "productos", "practicas", "contacto"];

/** Lo que se va a quitar, mientras se confirma. */
type RemoveTarget = { kind: "seccion"; section: Section } | { kind: "pagina"; page: SitePage };

type Device = "computador" | "tablet" | "celular";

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
  const [device, setDevice] = useState<Device>("computador");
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
              {DEVICES.map((option) => (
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
        <div
          className={cn(
            "rounded-xl transition-[background-color,padding] duration-500 ease-out",
            device !== "computador" && "bg-gris-150 px-4 py-8",
          )}
        >
          <WallTheme
            site={site}
            className={cn(
              "mx-auto flex w-full flex-col gap-4 transition-[max-width,padding,border-radius,box-shadow] duration-500 ease-[cubic-bezier(0.2,0.7,0.2,1)]",
              device === "computador" && "max-w-full",
              device === "tablet" && "max-w-[768px] overflow-hidden rounded-[26px] border-[10px] border-gris-900 bg-site-background p-3 shadow-xl",
              device === "celular" && "max-w-[390px] overflow-hidden rounded-[30px] border-8 border-gris-900 bg-site-background p-2 shadow-xl",
            )}
          >
            <WallProfile
              site={site}
              coverAction={
                <FilePill
                  className="shadow-sm"
                  onFile={async (file) => {
                    dispatch({ type: "perfil", patch: { coverImage: await readImage(file, 1600) } });
                    showToast("Portada actualizada");
                  }}
                >
                  <Icon name="upload-simple" className="size-4" />
                  Cambiar portada
                </FilePill>
              }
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

            {sections.length === 0 && activePage.starter !== "contacto" && (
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
                  onRemove={() => setRemoving({ kind: "seccion", section })}
                />
                {index === 0 && <AddSectionBar onClick={() => setSectionModal(true)} />}
              </div>
            ))}
            {sections.length === 0 && <AddSectionBar onClick={() => setSectionModal(true)} />}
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
      className="group flex items-center justify-center gap-2 rounded-xl border border-dashed border-gris-500 bg-gris-100 px-4 py-3.5 font-sans text-sm font-semibold text-gris-700 transition-[color,border-color,background-color] duration-200 hover:border-verde hover:bg-white hover:text-verde focus-visible:outline-2 focus-visible:outline-verde"
    >
      <Icon name="plus" className="size-4 transition-transform duration-300 group-hover:rotate-90" />
      Agregar sección: Galería, Reseñas, Preguntas, Video
    </button>
  );
}

function EditableSection({
  section,
  page,
  editing,
  onEdit,
  onDone,
  onRemove,
}: {
  section: Section;
  page: SitePage;
  editing: boolean;
  onEdit: () => void;
  onDone: () => void;
  onRemove: () => void;
}) {
  const { site, dispatch } = usePanel();
  const products = productsForPage(site, page);
  const published = site.products.filter((product) => product.visible).length;
  const limit = productLimit(site);

  const meta = editing ? (
    <Tag>Editando</Tag>
  ) : !section.visible ? (
    <Tag icon={false}>Oculta para tus clientes</Tag>
  ) : section.type === "productos" ? (
    <span className="font-sans text-xs text-gris-700">
      {published} publicados
    </span>
  ) : null;

  // Las secciones agregadas se pueden quitar; las principales solo ocultar.
  const removable = !CORE_SECTIONS.includes(section.type);
  const toggleVisible = (
    <Pill
      onClick={() => dispatch({ type: "seccion", id: section.id, patch: { visible: !section.visible } })}
      aria-label={`${section.visible ? "Ocultar" : "Mostrar"} ${section.title}`}
    >
      <Icon name={section.visible ? "eye-slash" : "eye"} className="size-4" />
      {section.visible ? "Ocultar" : "Mostrar"}
    </Pill>
  );
  const remove = removable && (
    <Pill onClick={onRemove} aria-label={`Quitar ${section.title}`} className="hover:border-peligro hover:text-peligro">
      <Icon name="trash" className="size-4" />
      Quitar
    </Pill>
  );
  const actions = editing ? (
    <>
      {toggleVisible}
      {remove}
    </>
  ) : (
    <>
      <Pill onClick={onEdit} aria-label={`Editar ${section.title}`}>
        <Icon name="pencil-simple" className="size-4" />
        Editar
      </Pill>
      {(removable || !section.visible) && toggleVisible}
      {remove}
    </>
  );

  let body: React.ReactNode;
  if (editing) {
    body = (
      <div className="animar-entrada flex flex-col gap-5 font-sans text-gris-900">
        {section.type === "historia" && <StoryEditor section={section} onDone={onDone} />}
        {section.type === "productos" && <ProductsEditor section={section} onDone={onDone} />}
        {section.type === "practicas" && <PracticesEditor section={section} onDone={onDone} />}
        {!CORE_SECTIONS.includes(section.type) && (
          <ExtraEditor section={section} onDone={onDone} />
        )}
      </div>
    );
  } else if (section.type === "historia") {
    body = <StoryContent section={section} />;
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
    body = <ExtraContent section={section} />;
  }

  return (
    <SectionCard id={section.id} title={section.title} meta={meta} actions={actions} editing={editing} muted={!section.visible && !editing}>
      {body}
    </SectionCard>
  );
}

function EditorProducts({ site, products, canAdd }: { site: Site; products: Product[]; canAdd: boolean }) {
  return (
    <ProductsLayout
      site={site}
      leading={site.template === "servicios" || !canAdd ? undefined : <NewProductTile />}
      items={products.map((product) => ({
        product,
        node: site.template === "servicios" ? <ServiceRow site={site} product={product} /> : <ProductTile site={site} product={product} />,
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
      <ContactContent site={site} />
    </SectionCard>
  );
}
