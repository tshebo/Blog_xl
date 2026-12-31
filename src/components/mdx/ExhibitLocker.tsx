import React from "react";
import type { StampTone } from "@/lib/dossiers";

const toneStyles: Record<StampTone, string> = {
  crimson: "border-crimson/50 text-crimson bg-crimson/5",
  slatearch: "border-slatearch/50 text-slatearch bg-slatearch/5",
  amberstamp: "border-amberstamp/50 text-amberstamp bg-amberstamp/5",
  neutral: "border-hairline text-muted bg-paper",
};

export function ExhibitLocker({ children }: { children: React.ReactNode }) {
  return <div className="exhibit-locker space-y-3">{children}</div>;
}

export function Exhibit({
  code,
  title,
  stamp,
  tone = "slatearch",
  defaultOpen = false,
  children,
}: {
  code: string;
  title: string;
  stamp?: string;
  tone?: StampTone;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  return (
    <details
      open={defaultOpen || undefined}
      className="exhibit-item group border border-hairline open:border-ink open:shadow-[2px_2px_0px_#18181B] hover:border-ink/60 rounded-sm bg-paper transition-shadow"
    >
      <summary className="exhibit-toggle list-none w-full text-left px-4 py-3 flex items-center justify-between gap-3 cursor-pointer">
        <div className="flex flex-wrap items-center gap-2.5 min-w-0">
          <span className="font-mono text-[11px] font-bold text-ink bg-card border border-ink px-1.5 py-0.5 rounded-sm shrink-0">
            {code}
          </span>
          <span className="font-display text-sm sm:text-[15px] font-bold text-ink leading-snug">
            {title}
          </span>
          {stamp ? (
            <span
              className={`font-mono text-[9px] font-semibold px-1.5 py-0.5 border stamp rounded-sm ${toneStyles[tone]}`}
            >
              {stamp}
            </span>
          ) : null}
        </div>
        <span
          aria-hidden="true"
          className="exhibit-icon font-mono text-base font-bold text-ink w-6 h-6 flex items-center justify-center border border-hairline bg-card rounded-sm shrink-0"
        >
          <span className="group-open:hidden">+</span>
          <span className="hidden group-open:inline">−</span>
        </span>
      </summary>

      <div className="exhibit-body px-4 pb-4 pt-2 border-t border-hairline bg-card text-sm text-ink leading-relaxed">
        {children}
      </div>
    </details>
  );
}
