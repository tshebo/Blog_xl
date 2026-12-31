import { notFound } from "next/navigation";
import { getAllDossiers, getPrimaryDossier } from "@/lib/dossiers";
import { DossierView } from "@/components/DossierView";

export default function HomePage() {
  const dossiers = getAllDossiers();
  const primary = getPrimaryDossier();

  if (!primary) {
    notFound();
  }

  return <DossierView dossiers={dossiers} dossier={primary} />;
}
