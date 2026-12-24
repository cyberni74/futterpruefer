import { v1Zuletzt } from "@/lib/methodik-rank";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { brandFilterOptions, canonicalBrand } from "@/lib/brand-alias";
import { publishedWhere, reviewCardSelect } from "@/lib/queries";
import { filterQuery, orderByFor, paginate, PRICE_CLASSES, SORTS, type ReviewFilters } from "@/lib/filters";
import { priceClassCandidateWhere, reviewsMatchingPriceFilter } from "@/lib/price-source";
import { PRICE_CLASS_LABEL } from "@/lib/site";
import { ReviewCard } from "./review-card";
import { CompareProvider, CompareToggle } from "./compare";

export async function ReviewListing({ basePath, filters, categoryId, showAnimal }: { basePath: string; filters: ReviewFilters; categoryId?: string; showAnimal?: boolean }) {
  const scope = {
    ...publishedWhere(),
    ...(categoryId ? { categoryId } : {}),
    ...(filters.tier ? { category: { animal: filters.tier } } : {}),
  };
  const brandRows = await prisma.review.groupBy({ by: ["brand"], where: scope, _count: { _all: true } });
  const rawBrands = brandRows.map((b) => b.brand).filter(Boolean);
  const brands = brandFilterOptions(brandRows.filter((b) => b.brand).map((b) => ({ brand: b.brand, count: b._count._all })));
  const markeVariants = filters.marke ? rawBrands.filter((b) => canonicalBrand(b).toLowerCase() === filters.marke!.toLowerCase()) : [];
  const listWhere = {
    ...publishedWhere(),
    ...(categoryId ? { categoryId } : {}),
    ...(filters.marke ? { brand: { in: markeVariants.length ? markeVariants : [filters.marke] } } : {}),
    ...(filters.tier ? { category: { animal: filters.tier } } : {}),
    ...(filters.min > 0 ? { totalScore: { gte: filters.min } } : {}),
  };
  // Alle Treffer laden und erst danach in Seiten teilen: Reihenfolge, Gesamtzahl und Vergleichsauswahl
  // bleiben so über alle Seiten gleich. Mit Preisklasse: Kandidaten per Prisma, exakte Quellenprüfung danach.
  const gefunden = filters.preis
    ? reviewsMatchingPriceFilter(await prisma.review.findMany({
        where: { AND: [listWhere, priceClassCandidateWhere(filters.preis)] },
        orderBy: orderByFor(filters.sort),
        select: { ...reviewCardSelect, pricePerKg: true, layoutData: true },
      }), Infinity)
    : await prisma.review.findMany({
        where: listWhere,
        orderBy: orderByFor(filters.sort),
        select: reviewCardSelect,
      });
  // Tests auf Version 1 stehen am Listenende, nicht zwischen Version-2-Werten (nur bei Sortierung nach Punkten)
  const reviews = filters.sort === "punkte" || !(["neu", "preis_auf", "preis_ab"] as string[]).includes(filters.sort) ? v1Zuletzt(gefunden) : gefunden;

  const { page, seite, seiten, von, bis } = paginate(reviews, filters.seite);
  const field = "min-h-11 rounded-xl border border-border bg-surface px-3 text-sm font-medium";
  return (
    <CompareProvider>
      <form method="get" action={basePath} className="mb-8 grid grid-cols-2 gap-3 rounded-2xl border border-border bg-bg-soft p-3 sm:flex sm:flex-wrap sm:items-end" aria-label="Filter und Sortierung">
        <label className="flex flex-col gap-1 text-xs font-bold uppercase tracking-wide text-muted">
          Sortierung
          <select name="sort" defaultValue={filters.sort} className={field}>
            {Object.entries(SORTS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-xs font-bold uppercase tracking-wide text-muted">
          Preisklasse
          <select name="preis" defaultValue={filters.preis ?? ""} className={field}>
            <option value="">Alle</option>
            {PRICE_CLASSES.map((p) => <option key={p} value={p}>{PRICE_CLASS_LABEL[p]}</option>)}
          </select>
        </label>
        {brands.length > 1 && (
          <label className="flex flex-col gap-1 text-xs font-bold uppercase tracking-wide text-muted">
            Marke
            <select name="marke" defaultValue={filters.marke ?? ""} className={field}>
              <option value="">Alle Marken</option>
              {filters.marke && !brands.includes(filters.marke) && <option value={filters.marke}>{filters.marke}</option>}
              {brands.map((b) => <option key={b} value={b}>{b}</option>)}
            </select>
          </label>
        )}
        {showAnimal && (
          <label className="flex flex-col gap-1 text-xs font-bold uppercase tracking-wide text-muted">
            Tierart
            <select name="tier" defaultValue={filters.tier ?? ""} className={field}>
              <option value="">Hund &amp; Katze</option>
              <option value="HUND">Hund</option>
              <option value="KATZE">Katze</option>
            </select>
          </label>
        )}
        <label className="flex flex-col gap-1 text-xs font-bold uppercase tracking-wide text-muted">
          Mindestpunkte
          <select name="min" defaultValue={String(filters.min)} className={field}>
            {[0, 50, 75, 90].map((m) => <option key={m} value={m}>{m === 0 ? "Alle" : `ab ${m}`}</option>)}
          </select>
        </label>
        <div className="col-span-2 flex gap-2 sm:ml-auto">
          <button type="submit" className="min-h-11 flex-1 rounded-full bg-brand px-5 text-sm font-bold text-white hover:bg-brand-strong dark:text-black sm:flex-none">Anwenden</button>
          <Link href={basePath} className="inline-flex min-h-11 items-center rounded-full px-4 text-sm font-semibold text-muted hover:text-fg">Zurücksetzen</Link>
        </div>
      </form>

      <h2 className="sr-only">Testergebnisse</h2>
      <p className="mb-4 text-sm text-muted" aria-live="polite">{reviews.length} {reviews.length === 1 ? "Test" : "Tests"} gefunden{seiten > 1 ? ` · Anzeige ${von}–${bis}` : ""} · Bis zu 3 Produkte zum Vergleich auswählen</p>
      {reviews.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border p-8 text-center text-muted">Keine Tests für diese Filter.</p>
      ) : (
        <ul className="grid gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {page.map((r) => (
            <li key={r.id} className="flex flex-col gap-1">
              <ReviewCard review={r} />
              <CompareToggle id={r.id} title={r.title} />
            </li>
          ))}
        </ul>
      )}
      {seiten > 1 && (
        <nav aria-label="Seitennavigation" className="mt-10 flex flex-wrap items-center justify-center gap-2">
          {seite > 1 && <Link href={`${basePath}${filterQuery(filters, seite - 1)}`} rel="prev" className="inline-flex min-h-11 items-center rounded-full border border-border px-4 text-sm font-semibold hover:border-brand hover:text-brand">Zurück</Link>}
          {Array.from({ length: seiten }, (_, i) => i + 1).map((n) => (
            n === seite
              ? <span key={n} aria-current="page" className="inline-flex size-11 items-center justify-center rounded-full bg-brand text-sm font-bold text-white dark:text-black"><span className="sr-only">Seite </span>{n}</span>
              : <Link key={n} href={`${basePath}${filterQuery(filters, n)}`} className="inline-flex size-11 items-center justify-center rounded-full border border-border text-sm font-semibold hover:border-brand hover:text-brand"><span className="sr-only">Seite </span>{n}</Link>
          ))}
          {seite < seiten && <Link href={`${basePath}${filterQuery(filters, seite + 1)}`} rel="next" className="inline-flex min-h-11 items-center rounded-full border border-border px-4 text-sm font-semibold hover:border-brand hover:text-brand">Weiter</Link>}
        </nav>
      )}
    </CompareProvider>
  );
}
