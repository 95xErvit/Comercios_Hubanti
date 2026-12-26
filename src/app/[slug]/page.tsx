import type { Metadata } from "next";
import { PublicSite } from "@/components/site/PublicSite";
import { SAMPLE_SITE } from "@/data/sample-site";

/** Página publicada del comercio: hubanti.co/<nombre-del-negocio>. */

export function generateStaticParams() {
  return [{ slug: SAMPLE_SITE.slug }];
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  if (slug === SAMPLE_SITE.slug) {
    return { title: { absolute: SAMPLE_SITE.profile.name }, description: SAMPLE_SITE.profile.bio };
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
  const fallback = slug === SAMPLE_SITE.slug ? SAMPLE_SITE : null;
  return <PublicSite slug={slug} pageKey={pagina} fallback={fallback} />;
}
