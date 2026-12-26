"use client";

import { useEffect, useRef, useState } from "react";
import { ProductsLayout, ProductTile, SectionCard, ServiceRow, StoryContent, WallProfile, WallTheme } from "@/components/site/Wall";
import { cn } from "@/lib/cn";
import { findSection, visibleProducts } from "@/lib/site";
import type { Site } from "@/lib/types";

const BASE_WIDTH = 960;

/** Miniatura de la página del comercio (portada, perfil e historia) a escala. */
export function SitePreview({ site, className }: { site: Site; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.5);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => setScale(entry.contentRect.width / BASE_WIDTH));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const story = findSection(site, "historia");
  const products = findSection(site, "productos");

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={cn("pointer-events-none relative overflow-hidden rounded-lg bg-gris-300 select-none", className)}
    >
      <div style={{ width: BASE_WIDTH, transform: `scale(${scale})`, transformOrigin: "top left" }} inert>
        <WallTheme site={site} className="flex flex-col gap-4 bg-site-background p-6">
          <WallProfile site={site} />
          {story && (
            <SectionCard title={story.title}>
              <StoryContent section={story} />
            </SectionCard>
          )}
          {products && (
            <SectionCard title={products.title}>
              <ProductsLayout
                site={site}
                items={visibleProducts(site)
                  .slice(0, 6)
                  .map((product) => ({
                    product,
                    node:
                      site.template === "servicios" ? (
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
