import React from "react";
import type { StampTone } from "@/lib/dossiers";
import { Exhibit, ExhibitLocker } from "./ExhibitLocker";
import Link from "next/link";

type HeadlineCardProps = {
  stamp?: string;
  tone?: "crimson" | "slatearch" | "amberstamp" | "neutral";
  title: string;
  subtitle?: string;
  href: string;
  cta?: string;
};

export function HeadlineCard({
  stamp,
  tone = "slatearch",
  title,
  subtitle,
  href,
  cta = "Read dossier →",
}: HeadlineCardProps) {
  return (
    <Link
      href={href}
      data-tone={tone}
      className="block border-2 border-[#18181B] bg-[#F4F3EF] p-5 shadow-[4px_4px_0px_#18181B] transition-transform hover:-translate-y-0.5"
    >
      {stamp && (
        <div className="mb-2 text-xs font-mono uppercase tracking-wider opacity-80">
          {stamp}
        </div>
      )}
      <div className="text-lg font-bold text-[#18181B]">{title}</div>
      {subtitle && (
        <p className="mt-1 text-sm text-[#18181B]/80">{subtitle}</p>
      )}
      <div className="mt-3 text-sm font-semibold underline">{cta}</div>
    </Link>
  );
}

export function DossierSection({
  id,
  title,
  badge,
  badgeTone = "neutral",
  children,
}: {
  id: string;
  title: string;
  badge?: string;
  badgeTone?: StampTone;
  children: React.ReactNode;
}) {
  const badgeColor =
    badgeTone === "crimson"
      ? "text-crimson font-semibold"
      : badgeTone === "slatearch"
        ? "text-slatearch font-semibold"
        : badgeTone === "amberstamp"
          ? "text-amberstamp font-semibold"
          : "text-muted";

  return (
    <section id={id} className="dossier-section mb-12">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-ink pb-2 mb-5">
        <h2 className="font-mono text-sm font-bold uppercase tracking-wider text-ink">
          {title}
        </h2>
        {badge ? (
          <span className={`font-mono text-[10px] uppercase ${badgeColor}`}>
            {badge}
          </span>
        ) : null}
      </div>
      <div className="space-y-4 font-sans text-sm sm:text-[15px] text-ink leading-relaxed">
        {children}
      </div>
    </section>
  );
}

export function Callout({
  title,
  tone = "slatearch",
  children,
}: {
  title: string;
  tone?: StampTone;
  children: React.ReactNode;
}) {
  const titleColor =
    tone === "crimson"
      ? "text-crimson"
      : tone === "amberstamp"
        ? "text-amberstamp"
        : tone === "slatearch"
          ? "text-slatearch"
          : "text-ink";

  return (
    <div className="border border-hairline bg-paper p-4 sm:p-5 rounded-sm my-5">
      <div
        className={`font-mono text-[11px] font-bold uppercase tracking-wider mb-2 ${titleColor}`}
      >
        {title}
      </div>
      <div className="text-sm space-y-2">{children}</div>
    </div>
  );
}

export function InlineNotice({
  tone = "crimson",
  children,
}: {
  tone?: StampTone;
  children: React.ReactNode;
}) {
  const color =
    tone === "crimson"
      ? "text-crimson"
      : tone === "amberstamp"
        ? "text-amberstamp"
        : tone === "slatearch"
          ? "text-slatearch"
          : "text-ink";

  return (
    <div
      className={`font-mono text-xs uppercase tracking-wider font-semibold pt-2 ${color}`}
    >
      {children}
    </div>
  );
}

export interface ComparisonRow {
  label: string;
  left: string;
  right: string;
  emphasize?: "crimson" | "slatearch" | "amberstamp";
  highlightRow?: boolean;
  stamp?: string;
}

export function ComparisonTable({
  headers,
  rows,
}: {
  headers: [string, string, string];
  rows: ComparisonRow[];
}) {
  return (
    <div className="overflow-x-auto border border-ink rounded-sm shadow-[2px_2px_0px_#18181B] my-5">
      <table className="w-full text-left border-collapse min-w-[640px]">
        <thead>
          <tr className="bg-paper border-b-2 border-ink">
            <th className="font-mono text-[11px] uppercase tracking-wider text-muted p-3 border-r border-hairline w-1/5">
              {headers[0]}
            </th>
            <th className="font-mono text-[11px] uppercase tracking-wider text-ink p-3 border-r border-hairline w-2/5">
              {headers[1]}
            </th>
            <th className="font-mono text-[11px] uppercase tracking-wider text-ink p-3 w-2/5">
              {headers[2]}
            </th>
          </tr>
        </thead>
        <tbody className="font-sans text-sm divide-y divide-hairline bg-card">
          {rows.map((row) => {
            const cellEmphasis =
              row.emphasize === "crimson"
                ? "font-semibold text-crimson"
                : row.emphasize === "slatearch"
                  ? "font-semibold text-slatearch"
                  : row.emphasize === "amberstamp"
                    ? "font-semibold text-amberstamp"
                    : "";

            return (
              <tr
                key={row.label}
                className={row.highlightRow ? "bg-amberstamp/10" : undefined}
              >
                <td
                  className={`font-mono text-[11px] uppercase p-3 border-r border-hairline ${
                    row.highlightRow
                      ? "font-bold text-amberstamp"
                      : "font-semibold text-muted bg-paper/40"
                  }`}
                >
                  {row.label}
                </td>
                <td className={`p-3 border-r border-hairline ${cellEmphasis}`}>
                  {row.stamp ? (
                    <span className="inline-flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold px-2 py-0.5 border border-amberstamp bg-card text-amberstamp rounded-sm">
                        {row.stamp}
                      </span>
                      <span className="font-mono text-[10px] text-amberstamp uppercase">
                        {row.left.replace(row.stamp, "").trim()}
                      </span>
                    </span>
                  ) : (
                    row.left
                  )}
                </td>
                <td className={`p-3 ${cellEmphasis}`}>
                  {row.stamp ? (
                    <span className="inline-flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold px-2 py-0.5 border border-amberstamp bg-card text-amberstamp rounded-sm">
                        {row.stamp}
                      </span>
                      <span className="font-mono text-[10px] text-amberstamp uppercase">
                        {row.right.replace(row.stamp, "").trim()}
                      </span>
                    </span>
                  ) : (
                    row.right
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export function QuestionCard({
  number,
  title,
  tone = "slatearch",
  children,
}: {
  number: string;
  title: string;
  tone?: StampTone;
  children: React.ReactNode;
}) {
  const borderClass =
    tone === "crimson"
      ? "border-l-crimson"
      : tone === "amberstamp"
        ? "border-l-amberstamp"
        : "border-l-slatearch";

  const labelClass =
    tone === "crimson"
      ? "text-crimson"
      : tone === "amberstamp"
        ? "text-amberstamp"
        : "text-slatearch";

  return (
    <div
      className={`border border-hairline bg-paper p-5 rounded-sm border-l-4 ${borderClass} space-y-2.5`}
    >
      <div
        className={`font-mono text-[10px] font-bold uppercase tracking-widest ${labelClass}`}
      >
        {number}
      </div>
      <h3 className="font-display text-lg font-bold text-ink">{title}</h3>
      <div className="font-sans text-sm text-ink leading-relaxed space-y-2.5">
        {children}
      </div>
    </div>
  );
}

export function EpistemicSplit({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">{children}</div>
  );
}

export function EpistemicColumn({
  title,
  badge,
  tone = "slatearch",
  children,
}: {
  title: string;
  badge: string;
  tone?: "slatearch" | "amberstamp";
  children: React.ReactNode;
}) {
  const isSlate = tone === "slatearch";

  return (
    <div
      className={`border bg-paper p-5 rounded-sm border-t-4 ${
        isSlate
          ? "border-slatearch/40 border-t-slatearch"
          : "border-amberstamp/40 border-t-amberstamp"
      }`}
    >
      <div className="flex items-center justify-between gap-2 mb-4">
        <h3
          className={`font-mono text-xs font-bold uppercase tracking-wider ${
            isSlate ? "text-slatearch" : "text-amberstamp"
          }`}
        >
          {title}
        </h3>
        <span
          className={`font-mono text-[9px] px-1.5 py-0.5 rounded-sm shrink-0 ${
            isSlate
              ? "bg-slatearch/10 text-slatearch"
              : "bg-amberstamp/10 text-amberstamp"
          }`}
        >
          {badge}
        </span>
      </div>
      <ul className="space-y-4 font-sans text-sm text-ink leading-relaxed">
        {children}
      </ul>
    </div>
  );
}

export function EpistemicItem({
  heading,
  tone = "slatearch",
  dashed = false,
  children,
}: {
  heading: string;
  tone?: StampTone;
  dashed?: boolean;
  children: React.ReactNode;
}) {
  const headingColor =
    tone === "crimson"
      ? "text-crimson"
      : tone === "amberstamp"
        ? "text-amberstamp"
        : "text-slatearch";

  return (
    <li
      className={
        dashed
          ? "p-3 bg-card border border-dashed border-amberstamp/50 rounded-sm"
          : undefined
      }
    >
      <strong
        className={`block font-mono text-[11px] uppercase mb-0.5 ${headingColor}`}
      >
        {heading}
      </strong>
      <div>{children}</div>
    </li>
  );
}

export const mdxComponents = {
  DossierSection,
  Callout,
  InlineNotice,
  ComparisonTable,
  QuestionCard,
  EpistemicSplit,
  EpistemicColumn,
  EpistemicItem,
  ExhibitLocker,
  Exhibit,
  p: (props: React.HTMLAttributes<HTMLParagraphElement>) => (
    <p className="leading-relaxed" {...props} />
  ),
  ul: (props: React.HTMLAttributes<HTMLUListElement>) => (
    <ul
      className="space-y-2 list-disc pl-5 marker:text-crimson"
      {...props}
    />
  ),
  li: (props: React.HTMLAttributes<HTMLLIElement>) => (
    <li className="leading-relaxed" {...props} />
  ),
  strong: (props: React.HTMLAttributes<HTMLElement>) => (
    <strong className="font-semibold text-ink" {...props} />
  ),
  blockquote: (props: React.HTMLAttributes<HTMLQuoteElement>) => (
    <blockquote
      className="border-l-4 border-ink bg-paper px-4 py-3 text-sm italic text-ink rounded-r-sm"
      {...props}
    />
  ),
};
