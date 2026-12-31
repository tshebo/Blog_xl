import React from "react";
import { MDXRemote } from "next-mdx-remote/rsc";
import remarkGfm from "remark-gfm";
import type { DossierMeta, DossierRecord } from "@/lib/dossiers";
import { DossierShell } from "./DossierShell";
import { mdxComponents } from "./mdx/DossierComponents";

export function DossierView({
  dossiers,
  dossier,
}: {
  dossiers: DossierMeta[];
  dossier: DossierRecord;
}) {
  return (
    <DossierShell dossiers={dossiers} activeDossier={dossier.meta}>
      <MDXRemote
        source={dossier.content}
        components={mdxComponents}
        options={{
          mdxOptions: {
            remarkPlugins: [remarkGfm],
          },
        }}
      />
    </DossierShell>
  );
}
