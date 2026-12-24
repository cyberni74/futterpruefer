export const SORTS = {
  punkte: { label: "Beste Bewertung" },
  neu: { label: "Neueste" },
  preis_auf: { label: "Preis/kg aufsteigend" },
  preis_ab: { label: "Preis/kg absteigend" },
} as const;
export type SortKey = keyof typeof SORTS;

export const PRICE_CLASSES = ["GUENSTIG", "MITTEL", "PREMIUM"] as const;
export type PriceClassKey = (typeof PRICE_CLASSES)[number];

/** Tests pro Seite im Archiv. */
export const PAGE_SIZE = 24;

export type ReviewFilters = { sort: SortKey; preis: PriceClassKey | null; tier: "HUND" | "KATZE" | null; min: number; marke: string | null; seite: number };

type Raw = Record<string, string | string[] | undefined> | null | undefined;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export function parseFilters(sp: Raw): ReviewFilters {
  const sort = one(sp?.sort);
  const preis = one(sp?.preis);
  const tier = one(sp?.tier);
  const min = Number(one(sp?.min));
  const marke = one(sp?.marke)?.trim().slice(0, 80) || null;
  const seite = Math.floor(Number(one(sp?.seite)));
  return {
    sort: sort && sort in SORTS ? (sort as SortKey) : "punkte",
    preis: preis && (PRICE_CLASSES as readonly string[]).includes(preis) ? (preis as PriceClassKey) : null,
    tier: tier === "HUND" || tier === "KATZE" ? tier : null,
    min: Number.isFinite(min) ? Math.min(100, Math.max(0, Math.round(min))) : 0,
    marke,
    seite: Number.isFinite(seite) && seite >= 1 ? Math.min(seite, 1000) : 1,
  };
}

/** Abfrage-Teil der Archiv-URL mit den aktiven Filtern (Standardwerte entfallen). */
export function filterQuery(f: ReviewFilters, seite = 1): string {
  const q = new URLSearchParams();
  if (f.sort !== "punkte") q.set("sort", f.sort);
  if (f.preis) q.set("preis", f.preis);
  if (f.marke) q.set("marke", f.marke);
  if (f.tier) q.set("tier", f.tier);
  if (f.min > 0) q.set("min", String(f.min));
  if (seite > 1) q.set("seite", String(seite));
  const s = q.toString();
  return s ? `?${s}` : "";
}

/** Seitenzahl und Ausschnitt; die Seite wird auf den gültigen Bereich begrenzt. */
export function paginate<T>(items: readonly T[], seite: number, size = PAGE_SIZE): { page: T[]; seite: number; seiten: number; von: number; bis: number } {
  const seiten = Math.max(1, Math.ceil(items.length / size));
  const s = Math.min(Math.max(1, seite), seiten);
  const start = (s - 1) * size;
  const page = items.slice(start, start + size);
  return { page, seite: s, seiten, von: items.length ? start + 1 : 0, bis: start + page.length };
}

export function orderByFor(sort: SortKey) {
  switch (sort) {
    case "neu": return [{ publishedAt: "desc" as const }];
    case "preis_auf": return [{ pricePerKg: { sort: "asc" as const, nulls: "last" as const } }];
    case "preis_ab": return [{ pricePerKg: { sort: "desc" as const, nulls: "last" as const } }];
    default: return [{ totalScore: "desc" as const }, { publishedAt: "desc" as const }];
  }
}

/** Vergleichs-IDs aus ?ids=a,b,c – max. 3, eindeutig, nur sichere Zeichen. */
export function parseCompareIds(v: string | string[] | undefined): string[] {
  const raw = one(v) ?? "";
  return [...new Set(raw.split(",").map((s) => s.trim()).filter((s) => /^[a-z0-9]{8,40}$/i.test(s)))].slice(0, 3);
}
