import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

export type StampTone = "crimson" | "slatearch" | "amberstamp" | "neutral";
export type DossierStatus = "active" | "queued" | "sealed";

export interface DossierStamp {
  label: string;
  tone: StampTone;
}

export interface DossierTab {
  id: string;
  label: string;
}

export interface DossierEntity {
  label: string;
  term: string;
}

export interface DossierMeta {
  id: string;
  slug: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  summaryLine: string;
  status: DossierStatus;
  featured: boolean;
  order: number;
  loggedDate: string;
  stamps: DossierStamp[];
  leadIn?: {
    label: string;
    text: string;
  };
  tabs: DossierTab[];
  entities: DossierEntity[];
  searchKeywords: string;
}

export interface DossierRecord {
  meta: DossierMeta;
  content: string;
}

const DOSSIERS_DIR = path.join(process.cwd(), "content", "dossiers");

function parseDossierFile(filename: string): DossierRecord {
  const fullPath = path.join(DOSSIERS_DIR, filename);
  const raw = fs.readFileSync(fullPath, "utf8");
  const { data, content } = matter(raw);
  const fallbackSlug = filename.replace(/\.mdx?$/, "");

  const meta: DossierMeta = {
    id: String(data.id ?? fallbackSlug.toUpperCase()),
    slug: String(data.slug ?? fallbackSlug),
    title: String(data.title ?? fallbackSlug),
    shortTitle: String(data.shortTitle ?? data.title ?? fallbackSlug),
    subtitle: String(data.subtitle ?? ""),
    summaryLine: String(data.summaryLine ?? ""),
    status: (data.status as DossierStatus) ?? "active",
    featured: Boolean(data.featured ?? false),
    order: Number(data.order ?? 999),
    loggedDate: String(data.loggedDate ?? "2026-12-30"),
    stamps: Array.isArray(data.stamps) ? data.stamps : [],
    leadIn: data.leadIn
      ? {
          label: String(data.leadIn.label ?? "Before You Read"),
          text: String(data.leadIn.text ?? ""),
        }
      : undefined,
    tabs: Array.isArray(data.tabs) ? data.tabs : [],
    entities: Array.isArray(data.entities) ? data.entities : [],
    searchKeywords: String(
      data.searchKeywords ?? `${data.id ?? ""} ${data.title ?? ""} ${fallbackSlug}`
    ),
  };

  return { meta, content };
}

export function getAllDossiers(): DossierMeta[] {
  if (!fs.existsSync(DOSSIERS_DIR)) {
    return [];
  }

  const files = fs
    .readdirSync(DOSSIERS_DIR)
    .filter((file) => file.endsWith(".mdx"));

  // Newest dossiers first: latest loggedDate on top, then curated order (higher = newer).
  return files
    .map((file) => parseDossierFile(file).meta)
    .sort(
      (a, b) =>
        b.loggedDate.localeCompare(a.loggedDate) ||
        b.order - a.order ||
        a.id.localeCompare(b.id)
    );
}

export function getDossierBySlug(slug: string): DossierRecord | null {
  if (!fs.existsSync(DOSSIERS_DIR)) {
    return null;
  }

  const files = fs
    .readdirSync(DOSSIERS_DIR)
    .filter((file) => file.endsWith(".mdx"));

  for (const file of files) {
    const record = parseDossierFile(file);
    if (record.meta.slug === slug) {
      return record;
    }
  }

  return null;
}

export function getPrimaryDossier(): DossierRecord | null {
  const all = getAllDossiers();
  const featured = all.find((d) => d.featured && d.status === "active");
  const firstActive = all.find((d) => d.status === "active");
  const target = featured ?? firstActive ?? all[0];
  return target ? getDossierBySlug(target.slug) : null;
}
