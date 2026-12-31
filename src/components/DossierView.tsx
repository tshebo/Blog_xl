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
          // Dossier MDX is first-party content stored in this repo and relies on
          // JSX expression props (e.g. headers={[...]}, rows={[...]}). next-mdx-remote
          // v6 removes JS expressions by default. blockDangerousJS stays enabled.
          blockJS: false,
          mdxOptions: {
            remarkPlugins: [remarkGfm],
          },
        }}
      />
    </DossierShell>
  );
}
