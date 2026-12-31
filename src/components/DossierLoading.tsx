import React from "react";

export function DossierLoading({ label = "RETRIEVING DOSSIER RECORD" }: { label?: string }) {
  return (
    <div className="min-h-screen flex flex-col bg-paper">
      {/* Top 2px animated archival scan bar */}
      <div className="h-0.5 w-full bg-hairline overflow-hidden">
        <div className="h-full w-1/3 bg-crimson animate-archival-scan" />
      </div>

      <div className="flex-1 w-full max-w-5xl mx-auto p-4 sm:p-6 lg:p-10">
        <div className="border border-ink bg-card p-6 sm:p-8 rounded-sm shadow-[3px_3px_0px_#18181B]">
          <div className="flex items-center justify-between gap-3 border-b-2 border-ink pb-4 mb-6">
            <div className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-crimson">
              <span className="inline-block w-2 h-2 bg-crimson rounded-full animate-pulse" />
              {label}...
            </div>
            <span className="font-mono text-[10px] text-muted uppercase">
              STATIC ARCHIVE INDEX
            </span>
          </div>

          <div className="space-y-4 animate-pulse">
            <div className="h-8 bg-hairline/70 rounded-sm w-4/5" />
            <div className="h-4 bg-hairline/50 rounded-sm w-3/5" />
            <div className="flex gap-2 pt-2">
              <div className="h-6 w-36 bg-hairline/60 rounded-sm" />
              <div className="h-6 w-28 bg-hairline/60 rounded-sm" />
              <div className="h-6 w-32 bg-hairline/60 rounded-sm" />
            </div>
            <div className="border-l-4 border-crimson/40 bg-paper p-4 rounded-r-sm space-y-2 mt-6">
              <div className="h-3 bg-hairline/60 rounded-sm w-24" />
              <div className="h-4 bg-hairline/50 rounded-sm w-full" />
              <div className="h-4 bg-hairline/50 rounded-sm w-5/6" />
            </div>
            <div className="pt-6 space-y-3">
              <div className="h-5 bg-hairline/70 rounded-sm w-1/2" />
              <div className="h-4 bg-hairline/40 rounded-sm w-full" />
              <div className="h-4 bg-hairline/40 rounded-sm w-11/12" />
              <div className="h-4 bg-hairline/40 rounded-sm w-4/5" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
