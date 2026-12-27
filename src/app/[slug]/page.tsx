import type { Metadata } from "next";
import { PublicSite } from "@/components/site/PublicSite";
import { SAMPLE_SITES, sampleSiteBySlug } from "@/data/sample-site";

/**
 * Sitio publicado del comercio: hubanti.co/<negocio> (landing), /<negocio>-web y /<negocio>-tienda.
 */

export function generateStaticParams() {
  return Object.values(SAMPLE_SITES).map((site) => ({ slug: site.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const sample = sampleSiteBySlug(slug);
  if (sample) {
    return { title: { absolute: sample.profile.name }, description: sample.profile.bio };
  }
  return { title: { absolute: "Página de comercio · Hubanti" } };
}

export default async function SitePage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ pagina?: string }>;
}) {
  const { slug } = await params;
  const { pagina } = await searchParams;
  const fallback = sampleSiteBySlug(slug);
  return <PublicSite slug={slug} pageKey={pagina} fallback={fallback} />;
}
