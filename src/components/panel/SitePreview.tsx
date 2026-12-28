"use client";

import { useEffect, useRef, useState } from "react";
import { ProductsLayout, ProductTile, rowCatalog, SectionCard, ServiceRow, StoryContent, WallProfile, WallTheme } from "@/components/site/Wall";
import { cn } from "@/lib/cn";
import { findSection, visibleProducts } from "@/lib/site";
import type { Site } from "@/lib/types";

/** Ancho mínimo al que se dibuja la página antes de reducirla (vista de escritorio). */
const MIN_WIDTH = 960;
const PADDING = 24;

/**
 * Miniatura de la página del comercio a escala.
 * Siempre deja ver la portada y el perfil completo (logo, nombre y datos): si la caja es ancha
 * y baja, se dibuja la página más ancha y se reduce más, en vez de mostrar solo la portada.
 */
export function SitePreview({ site, className }: { site: Site; className?: string }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  const [layout, setLayout] = useState({ scale: 0.5, width: MIN_WIDTH });

  useEffect(() => {
    const box = boxRef.current;
    const profile = profileRef.current;
    if (!box || !profile) return;
    const measure = () => {
      const { width, height } = box.getBoundingClientRect();
      if (!width || !height) return;
      // Alto sin escalar desde arriba hasta el final del perfil (offset* ignora el transform).
      const needed = profile.offsetTop + profile.offsetHeight + PADDING;
      const scale = Math.min(width / MIN_WIDTH, height / needed);
      setLayout((current) => {
        const next = { scale, width: width / scale };
        return Math.abs(current.scale - next.scale) < 0.002 && Math.abs(current.width - next.width) < 1 ? current : next;
      });
    };
    const observer = new ResizeObserver(measure);
    observer.observe(box);
    observer.observe(profile);
    return () => observer.disconnect();
  }, []);

  const story = findSection(site, "historia");
  const products = findSection(site, "productos");

  return (
    <div
      ref={boxRef}
      aria-hidden="true"
      className={cn("pointer-events-none relative overflow-hidden rounded-lg bg-gris-300 select-none", className)}
    >
      <div
        style={{ width: layout.width, transform: `scale(${layout.scale})`, transformOrigin: "top left" }}
        className="absolute top-0 left-0"
        inert
      >
        <WallTheme site={site} className="flex flex-col gap-(--site-section-gap) bg-site-background p-6">
          <div ref={profileRef}>
            <WallProfile site={site} />
          </div>
          {story && (
            <SectionCard title={story.title}>
              <StoryContent section={story} />
            </SectionCard>
          )}
          {products && (
            <SectionCard title={products.title} index={1}>
              <ProductsLayout
                site={site}
                items={visibleProducts(site)
                  .slice(0, 6)
                  .map((product) => ({
                    product,
                    node:
                      rowCatalog(site) ? (
                        <ServiceRow site={site} product={product} />
                      ) : (
                        <ProductTile site={site} product={product} />
                      ),
                  }))}
              />
            </SectionCard>
          )}
        </WallTheme>
      </div>
    </div>
  );
}
