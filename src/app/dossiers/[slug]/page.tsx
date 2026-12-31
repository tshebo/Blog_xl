import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAllDossiers, getDossierBySlug } from "@/lib/dossiers";
import { DossierView } from "@/components/DossierView";

export function generateStaticParams() {
  const dossiers = getAllDossiers();
  return dossiers.map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const dossier = getDossierBySlug(slug);
  if (!dossier) {
    return {
      title: "DOSSIER NOT FOUND // PROJECT ARCHIVE",
    };
  }
  return {
    title: `PROJECT ARCHIVE // ${dossier.meta.id} — ${dossier.meta.shortTitle}`,
    description: dossier.meta.subtitle,
  };
}

export default async function DossierPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const dossiers = getAllDossiers();
  const dossier = getDossierBySlug(slug);

  if (!dossier) {
    notFound();
  }

  return <DossierView dossiers={dossiers} dossier={dossier} />;
}
