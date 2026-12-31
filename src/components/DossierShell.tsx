"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import type { DossierMeta, StampTone } from "@/lib/dossiers";

const stampColorMap: Record<StampTone, string> = {
  crimson: "border-crimson text-crimson bg-crimson/5",
  slatearch: "border-slatearch text-slatearch bg-slatearch/5",
  amberstamp: "border-amberstamp text-amberstamp bg-amberstamp/5",
  neutral: "border-hairline text-ink bg-paper",
};

function clearEntityMarks(root: HTMLElement | null) {
  if (!root) return;
  const marks = root.querySelectorAll("mark.entity-highlight");
  marks.forEach((mark) => {
    const textNode = document.createTextNode(mark.textContent ?? "");
    mark.parentNode?.replaceChild(textNode, mark);
  });
  root.normalize();
}

function applyEntityMarks(root: HTMLElement | null, term: string): number {
  clearEntityMarks(root);
  if (!root || !term) return 0;

  let count = 0;
  const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const regex = new RegExp(`(${escaped})`, "gi");

  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      if (!node.nodeValue || !node.nodeValue.trim()) {
        return NodeFilter.FILTER_REJECT;
      }
      const parent = node.parentNode as HTMLElement | null;
      if (
        !parent ||
        ["SCRIPT", "STYLE", "BUTTON", "MARK"].includes(parent.tagName)
      ) {
        return NodeFilter.FILTER_REJECT;
      }
      return regex.test(node.nodeValue)
        ? NodeFilter.FILTER_ACCEPT
        : NodeFilter.FILTER_SKIP;
    },
  });

  const nodes: Text[] = [];
  let current = walker.nextNode();
  while (current) {
    nodes.push(current as Text);
    current = walker.nextNode();
  }

  nodes.forEach((textNode) => {
    const value = textNode.nodeValue ?? "";
    const frag = document.createDocumentFragment();
    const parts = value.split(regex);
    parts.forEach((part) => {
      if (part.toLowerCase() === term.toLowerCase()) {
        const mark = document.createElement("mark");
        mark.className = "entity-highlight";
        mark.textContent = part;
        frag.appendChild(mark);
        count++;
      } else if (part.length > 0) {
        frag.appendChild(document.createTextNode(part));
      }
    });
    textNode.parentNode?.replaceChild(frag, textNode);
  });

  return count;
}

export function DossierShell({
  dossiers,
  activeDossier,
  children,
}: {
  dossiers: DossierMeta[];
  activeDossier: DossierMeta;
  children: React.ReactNode;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);
  const [desktopCollapsed, setDesktopCollapsed] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<string>("all");
  const [navigatingTo, setNavigatingTo] = useState<string | null>(null);
  const [shareStatus, setShareStatus] = useState<
    "idle" | "copied" | "shared" | "error"
  >("idle");
  const [activeEntity, setActiveEntity] = useState<{
    label: string;
    term: string;
    matches: number;
  } | null>(null);

  const dossierRootRef = useRef<HTMLElement | null>(null);
  const shareTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const activeCount = useMemo(
    () => dossiers.filter((d) => d.status === "active").length,
    [dossiers]
  );
  const queuedCount = useMemo(
    () => dossiers.filter((d) => d.status === "queued").length,
    [dossiers]
  );
  const lastUpdated = useMemo(
    () =>
      dossiers.reduce(
        (latest, d) => (d.loggedDate > latest ? d.loggedDate : latest),
        ""
      ),
    [dossiers]
  );

  // Track breakpoint so the single sidebar element can be a slide-in drawer on
  // mobile and the collapsible static column on desktop.
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const update = () => {
      setIsDesktop(mq.matches);
      if (mq.matches) setMobileOpen(false);
    };
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // Mobile drawer: lock page scroll (preserving position), close on Escape.
  useEffect(() => {
    if (!mobileOpen || isDesktop) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileOpen, isDesktop]);

  useEffect(() => {
    return () => {
      if (shareTimerRef.current) clearTimeout(shareTimerRef.current);
    };
  }, []);

  const sidebarHidden = isDesktop ? desktopCollapsed : !mobileOpen;

  function flashShareStatus(status: "copied" | "shared" | "error") {
    setShareStatus(status);
    if (shareTimerRef.current) clearTimeout(shareTimerRef.current);
    shareTimerRef.current = setTimeout(() => setShareStatus("idle"), 2200);
  }

  async function handleShare() {
    const url = window.location.href;
    const shareData = {
      title: `${activeDossier.id} // ${activeDossier.title}`,
      text: activeDossier.summaryLine || activeDossier.subtitle || undefined,
      url,
    };

    if (typeof navigator.share === "function") {
      try {
        await navigator.share(shareData);
        flashShareStatus("shared");
        return;
      } catch (error) {
        // User dismissed the native share sheet: no fallback, no message.
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }
      }
    }

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
      } else {
        const textarea = document.createElement("textarea");
        textarea.value = url;
        textarea.setAttribute("readonly", "");
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        const copied = document.execCommand("copy");
        document.body.removeChild(textarea);
        if (!copied) throw new Error("Copy command was rejected");
      }
      flashShareStatus("copied");
    } catch {
      flashShareStatus("error");
    }
  }

  const filteredDossiers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return dossiers;
    return dossiers.filter((d) => {
      const hay = `${d.id} ${d.title} ${d.shortTitle} ${d.subtitle} ${d.summaryLine} ${d.searchKeywords}`.toLowerCase();
      return hay.includes(q);
    });
  }, [dossiers, searchQuery]);

  // Reset tabs, highlights, and navigation loading state when switching dossiers
  useEffect(() => {
    setActiveTab("all");
    setActiveEntity(null);
    setNavigatingTo(null);
    setShareStatus("idle");
    clearEntityMarks(dossierRootRef.current);
  }, [activeDossier.slug]);

  // Toggle visibility of .dossier-section elements with smooth fade-in on tab switch
  useEffect(() => {
    const root = dossierRootRef.current;
    if (!root) return;
    const sections = root.querySelectorAll<HTMLElement>(".dossier-section");
    sections.forEach((sec) => {
      if (activeTab === "all" || sec.id === activeTab) {
        sec.classList.remove("hidden", "animate-dossier-enter");
        void sec.offsetWidth;
        sec.classList.add("animate-dossier-enter");
      } else {
        sec.classList.add("hidden");
        sec.classList.remove("animate-dossier-enter");
      }
    });
  }, [activeTab, activeDossier.slug]);

  function handleEntityClick(label: string, term: string) {
    if (activeEntity?.term === term) {
      clearEntityMarks(dossierRootRef.current);
      setActiveEntity(null);
      return;
    }
    const matches = applyEntityMarks(dossierRootRef.current, term);
    setActiveEntity({ label, term, matches });
  }

  function handleResetEntity() {
    clearEntityMarks(dossierRootRef.current);
    setActiveEntity(null);
  }

  return (
    <>
      {/* TOP INSTITUTIONAL STICKY SEARCH HEADER */}
      <header className="sticky top-0 z-40 bg-paper/95 backdrop-blur border-b-2 border-ink">
        <div className="w-full px-4 sm:px-6 lg:px-8 h-auto sm:h-16 py-3 sm:py-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {/* Left: Sidebar Toggle + Brand Identity */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="lg:hidden p-2 border border-ink bg-card hover:bg-ink hover:text-paper transition-colors rounded-sm cursor-pointer"
              aria-label={mobileOpen ? "Close Mobile Sidebar" : "Open Mobile Sidebar"}
              aria-controls="archive-sidebar"
              aria-expanded={mobileOpen}
            >
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="square" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>

            <button
              type="button"
              onClick={() => setDesktopCollapsed((prev) => !prev)}
              className="hidden lg:inline-flex items-center justify-center p-2 border border-ink bg-card hover:bg-ink hover:text-paper transition-colors rounded-sm cursor-pointer"
              aria-label={desktopCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
              title={desktopCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
            >
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="square" d="M4 6h16M4 12h10M4 18h16" />
              </svg>
            </button>

            <Link href="/" className="flex flex-col leading-tight min-w-0">
              <div className="font-mono text-xs sm:text-sm font-bold tracking-wider text-ink uppercase truncate">
                PROJECT ARCHIVE <span className="text-muted">//</span> UNRESOLVED
                DOSSIERS
              </div>
              <div className="font-mono text-[10px] text-muted uppercase tracking-widest hidden sm:block">
                Independent Comparative Research Index &bull; Static Edition
              </div>
            </Link>
          </div>

          {/* Center/Right: Live Search & Status Stamp */}
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-72 md:w-80">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="SEARCH ARCHIVE BY ID, ENTITY, OR KEYWORD..."
                aria-label="Search Archive"
                className="w-full bg-card border border-ink/50 focus:border-ink focus:outline-none px-3 py-1.5 pr-8 font-mono text-[11px] uppercase placeholder:text-muted/70 rounded-sm"
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  title="Clear search"
                  aria-label="Clear search"
                  className="absolute right-2 top-1/2 -translate-y-1/2 font-mono text-sm text-muted hover:text-ink cursor-pointer"
                >
                  &times;
                </button>
              ) : null}
            </div>

            <div className="hidden md:flex items-center border border-crimson bg-crimson/5 px-2.5 py-1 rounded-sm shrink-0">
              <span className="font-mono text-[10px] font-semibold text-crimson stamp">
                [STATUS: PUBLIC ACCESS // REV. 2026]
              </span>
            </div>
          </div>
        </div>

        {/* Top 2px archival loading bar during dossier route transitions */}
        {navigatingTo ? (
          <div className="no-print h-0.5 w-full bg-hairline overflow-hidden">
            <div className="h-full w-1/3 bg-crimson animate-archival-scan" />
          </div>
        ) : null}
      </header>

      {/* Mobile sidebar backdrop */}
      <div
        aria-hidden="true"
        onClick={() => setMobileOpen(false)}
        className={`no-print fixed inset-0 z-40 bg-ink/50 backdrop-blur-[1px] transition-opacity duration-300 lg:hidden ${
          mobileOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />

      {/* MAIN APP SHELL (SLIDE-IN MOBILE DRAWER + COLLAPSIBLE DESKTOP SIDEBAR + READING PANE) */}
      <div className="flex-1 flex flex-col lg:flex-row w-full max-w-[1600px] mx-auto">
        {/* LEFT SIDEBAR: off-canvas drawer on mobile, static column on desktop */}
        <aside
          id="archive-sidebar"
          aria-label="Archive Index"
          aria-hidden={sidebarHidden ? true : undefined}
          inert={sidebarHidden}
          className={`no-print fixed inset-y-0 left-0 z-50 w-80 max-w-[85vw] overflow-y-auto overscroll-contain border-r-2 border-ink bg-paper shadow-[4px_0_0px_rgba(24,24,27,0.18)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            mobileOpen ? "translate-x-0" : "pointer-events-none -translate-x-full"
          } lg:static lg:inset-auto lg:z-auto lg:grid lg:w-72 lg:max-w-none lg:translate-x-0 lg:overflow-hidden lg:border-r lg:border-ink lg:bg-paper/75 lg:shadow-none lg:pointer-events-auto lg:transition-[grid-template-rows,width,opacity] ${
            desktopCollapsed
              ? "lg:grid-rows-[1fr] lg:w-0 lg:opacity-0 lg:border-r-0"
              : "lg:grid-rows-[1fr] xl:w-80 lg:opacity-100"
          }`}
        >
          <div className="overflow-hidden flex flex-col w-full min-h-full lg:min-h-0 lg:w-72 xl:w-80">
            {/* Mobile drawer header */}
            <div className="lg:hidden sticky top-0 z-10 flex items-center justify-between border-b-2 border-ink bg-paper px-4 py-3">
              <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-ink">
                Archive Index
              </span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close Sidebar"
                className="p-1.5 border border-ink bg-card hover:bg-ink hover:text-paper transition-colors rounded-sm cursor-pointer"
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="square" d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </div>
          {/* Archive Telemetry */}
          <div className="p-4 border-b border-hairline">
            <div className="font-mono text-[10px] font-semibold uppercase tracking-widest text-muted mb-3">
              Archive Telemetry
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div className="border border-hairline bg-card p-2 rounded-sm">
                <div className="font-mono text-[9px] text-muted uppercase">
                  Total Files
                </div>
                <div className="font-mono text-lg font-bold text-ink mt-0.5">
                  {String(dossiers.length).padStart(2, "0")}
                </div>
              </div>
              <div className="border border-hairline bg-card p-2 rounded-sm">
                <div className="font-mono text-[9px] text-muted uppercase">
                  Active / Q
                </div>
                <div className="font-mono text-lg font-bold text-amberstamp mt-0.5">
                  {String(activeCount).padStart(2, "0")}
                  <span className="text-xs text-muted">/{queuedCount}</span>
                </div>
              </div>
              <div className="border border-hairline bg-card p-2 rounded-sm">
                <div className="font-mono text-[9px] text-muted uppercase">
                  Updated
                </div>
                <div className="font-mono text-[11px] font-bold text-ink mt-1.5">
                  {lastUpdated || "—"}
                </div>
              </div>
            </div>
          </div>

          {/* Dossier Directory */}
          <div className="p-4 border-b border-hairline">
            <div className="flex items-center justify-between mb-3">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-muted">
                Dossier Directory
              </span>
              <span className="font-mono text-[10px] text-muted">
                {filteredDossiers.length} SHOWN
              </span>
            </div>

            {filteredDossiers.length === 0 ? (
              <div className="border border-dashed border-hairline bg-card p-3 rounded-sm font-mono text-[11px] text-muted">
                NO MATCHING DOSSIERS FOR &ldquo;{searchQuery.toUpperCase()}&rdquo;
              </div>
            ) : (
              <ul className="space-y-2.5">
                {filteredDossiers.map((dossier) => {
                  const isCurrent = dossier.slug === activeDossier.slug;
                  const isQueued = dossier.status === "queued";

                  return (
                    <li key={dossier.slug}>
                      <Link
                        href={`/dossiers/${dossier.slug}`}
                        onClick={() => {
                          setMobileOpen(false);
                          if (dossier.slug !== activeDossier.slug) {
                            setNavigatingTo(dossier.id);
                          }
                        }}
                        className={`block p-3 rounded-sm border transition-all duration-200 ease-out ${
                          isCurrent
                            ? "border-ink bg-card shadow-[3px_3px_0px_#18181B]"
                            : isQueued
                              ? "border-dashed border-hairline bg-paper opacity-80 hover:opacity-100 hover:border-ink/60 hover:-translate-y-0.5 hover:shadow-[2px_2px_0px_#18181B]"
                              : dossier.featured
                                ? "border-ink/60 bg-card shadow-[2px_2px_0px_#18181B] hover:border-ink hover:-translate-y-0.5 hover:shadow-[3px_3px_0px_#18181B]"
                                : "border-hairline bg-card hover:border-ink hover:-translate-y-0.5 hover:shadow-[2px_2px_0px_#18181B]"
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1 gap-2">
                          <span
                            className={`font-mono text-[10px] font-bold ${
                              isQueued ? "text-muted" : "text-slatearch"
                            }`}
                          >
                            {dossier.id}
                          </span>
                          {isQueued ? (
                            <span className="font-mono text-[9px] px-1.5 py-0.5 bg-amberstamp/10 text-amberstamp border border-amberstamp/40 uppercase rounded-sm">
                              Queued
                            </span>
                          ) : (
                            <span className="font-mono text-[9px] px-1.5 py-0.5 bg-crimson/10 text-crimson border border-crimson/40 uppercase rounded-sm">
                              Active
                            </span>
                          )}
                        </div>
                        <div
                          className={`font-display text-sm font-bold leading-snug ${
                            isQueued ? "text-muted" : "text-ink"
                          }`}
                        >
                          {dossier.shortTitle}
                        </div>
                        <div className="font-mono text-[10px] text-muted mt-1">
                          {dossier.summaryLine}
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {/* Index Entities (Text-Node Highlighting) */}
          <div className="p-4 border-b border-hairline">
            <div className="flex items-center justify-between mb-2">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-muted">
                Index Entities
              </span>
              {activeEntity ? (
                <button
                  type="button"
                  onClick={handleResetEntity}
                  className="font-mono text-[10px] text-crimson hover:underline uppercase cursor-pointer"
                >
                  Reset
                </button>
              ) : null}
            </div>
            <p className="font-sans text-[11px] text-muted mb-3">
              Select an entity to highlight mentions inside the active dossier:
            </p>
            <div className="flex flex-wrap gap-1.5">
              {activeDossier.entities.map((entity) => {
                const isSelected = activeEntity?.term === entity.term;
                return (
                  <button
                    key={entity.term}
                    type="button"
                    onClick={() => {
                      handleEntityClick(entity.label, entity.term);
                      if (!isDesktop) setMobileOpen(false);
                    }}
                    className={`font-mono text-[10px] px-2 py-1 border transition-colors rounded-sm cursor-pointer ${
                      isSelected
                        ? "bg-ink text-paper border-ink shadow-[2px_2px_0px_#991B1B]"
                        : "bg-card text-ink border-hairline hover:border-ink"
                    }`}
                  >
                    {entity.label}
                  </button>
                );
              })}
            </div>
            {activeEntity ? (
              <div className="mt-3 font-mono text-[10px] text-slatearch bg-slatearch/5 border border-slatearch/20 px-2 py-1 rounded-sm">
                HIGHLIGHTING &ldquo;{activeEntity.term.toUpperCase()}&rdquo; (
                {activeEntity.matches} MATCHES)
              </div>
            ) : null}
          </div>

          {/* Footer Note */}
          <div className="p-4 mt-auto">
            <div className="font-mono text-[10px] text-muted leading-relaxed">
              <div>
                MODE: <span className="text-ink font-semibold">STATIC ARCHIVE</span>
              </div>
              <div>
                CLASSIFICATION:{" "}
                <span className="text-ink font-semibold">OPTION A // DOSSIER</span>
              </div>
              <div className="mt-2 pt-2 border-t border-hairline text-[9px]">
                Documented court records are strictly separated from unverified
                hypotheses.
              </div>
            </div>
          </div>
          </div>
        </aside>

        {/* MAIN READING PANE */}
        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-10 bg-card transition-opacity duration-200">
          {navigatingTo ? (
            <div className="no-print max-w-5xl mx-auto mb-4 border border-crimson/40 bg-paper px-3 py-2 rounded-sm flex items-center gap-2 font-mono text-[11px] font-semibold text-crimson uppercase animate-dossier-enter">
              <span className="inline-block w-2 h-2 bg-crimson rounded-full animate-pulse" />
              LOADING DOSSIER // {navigatingTo}...
            </div>
          ) : null}
          <article
            key={activeDossier.slug}
            ref={dossierRootRef}
            id="dossierContent"
            className={`max-w-5xl mx-auto animate-dossier-enter transition-opacity duration-200 ${
              navigatingTo ? "opacity-55" : "opacity-100"
            }`}
          >
            {/* Dossier Header Block */}
            <div className="border-b-2 border-ink pb-6 mb-6">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div className="font-mono text-xs font-bold text-slatearch tracking-wider uppercase">
                  FILE REF: {activeDossier.id}
                </div>
                <button
                  type="button"
                  onClick={handleShare}
                  title="Share this dossier"
                  aria-live="polite"
                  className="no-print inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase px-3 py-1.5 border border-ink bg-paper hover:bg-ink hover:text-paper transition-colors rounded-sm shadow-[2px_2px_0px_#18181B] cursor-pointer"
                >
                  {shareStatus === "copied" || shareStatus === "shared" ? (
                    <svg
                      className="w-3.5 h-3.5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="square" d="M5 13l4 4L19 7" />
                    </svg>
                  ) : (
                    <svg
                      className="w-3.5 h-3.5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      viewBox="0 0 24 24"
                    >
                      <circle cx="18" cy="5" r="3" />
                      <circle cx="6" cy="12" r="3" />
                      <circle cx="18" cy="19" r="3" />
                      <path strokeLinecap="square" d="M8.6 10.5l6.8-4M8.6 13.5l6.8 4" />
                    </svg>
                  )}
                  {shareStatus === "copied"
                    ? "Link Copied"
                    : shareStatus === "shared"
                      ? "Shared"
                      : shareStatus === "error"
                        ? "Copy Failed"
                        : "Share"}
                </button>
              </div>

              <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-ink tracking-tight uppercase leading-tight">
                {activeDossier.title}
              </h1>
              {activeDossier.subtitle ? (
                <p className="mt-2 font-sans text-sm sm:text-base text-muted">
                  {activeDossier.subtitle}
                </p>
              ) : null}

              {/* Stamped Status Pills */}
              {activeDossier.stamps.length > 0 ? (
                <div className="mt-5 flex flex-wrap gap-2">
                  {activeDossier.stamps.map((stamp) => (
                    <span
                      key={stamp.label}
                      className={`font-mono text-[10px] font-semibold px-2.5 py-1 border stamp rounded-sm ${
                        stampColorMap[stamp.tone] ?? stampColorMap.neutral
                      }`}
                    >
                      {stamp.label}
                    </span>
                  ))}
                </div>
              ) : null}

              {/* Lead-In / Hook Callout */}
              {activeDossier.leadIn ? (
                <div className="mt-6 border-l-4 border-crimson bg-paper p-4 sm:p-5 rounded-r-sm">
                  <div className="font-mono text-[10px] font-bold uppercase tracking-widest text-crimson mb-1.5">
                    {activeDossier.leadIn.label}
                  </div>
                  <p className="font-sans text-sm sm:text-[15px] text-ink leading-relaxed">
                    {activeDossier.leadIn.text}
                  </p>
                </div>
              ) : null}
            </div>

            {/* Interactive Section Tabs */}
            {activeDossier.tabs.length > 0 ? (
              <div className="tab-bar no-print border-b border-hairline mb-8 overflow-x-auto">
                <nav
                  className="flex gap-1 sm:gap-2 min-w-max pb-px"
                  aria-label="Dossier Sections"
                >
                  <button
                    type="button"
                    onClick={() => setActiveTab("all")}
                    className={`font-mono text-[11px] font-semibold uppercase px-3 py-2 border-b-2 transition-colors cursor-pointer ${
                      activeTab === "all"
                        ? "border-ink text-ink"
                        : "border-transparent text-muted hover:text-ink"
                    }`}
                  >
                    Full Dossier
                  </button>
                  {activeDossier.tabs.map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`font-mono text-[11px] font-semibold uppercase px-3 py-2 border-b-2 transition-colors cursor-pointer ${
                        activeTab === tab.id
                          ? "border-ink text-ink"
                          : "border-transparent text-muted hover:text-ink"
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </nav>
              </div>
            ) : null}

            {/* MDX Rendered Content */}
            {children}

            {/* End of File Stamp */}
            <div className="border-t-2 border-ink pt-4 pb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-2 font-mono text-[10px] text-muted uppercase">
              <span>END OF FILE // {activeDossier.id}</span>
              <span>PROJECT ARCHIVE &bull; REV. {activeDossier.loggedDate}</span>
            </div>
          </article>
        </main>
      </div>
    </>
  );
}
