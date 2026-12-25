import { ohneMethodikV1 } from "./methodik-rank";
import { neuerTestText } from "@/lib/neuer-test-text";
import { themedNeighborIds } from "./related-themed";
import "server-only";
import { cache } from "react";
import { prisma } from "@/lib/db";
import type { Prisma } from "@/generated/prisma/client";
import { buildMonthlyWinners, currentPom } from "@/lib/pom";
import { FEATURED_COMPARISONS } from "@/lib/featured-comparison";
import { blogPath, blogSlugLookupKeys, databaseBlogSlug } from "@/lib/blog-slug-aliases";

export const publishedWhere = () => ({ status: "PUBLISHED" as const, publishedAt: { lte: new Date() } });

export const reviewCardSelect = {
  id: true,
  slug: true,
  title: true,
  brand: true,
  productName: true,
  keyword: true,
  teaser: true,
  imageUrl: true,
  imageAlt: true,
  imageBlur: true,
  totalScore: true,
  scoreRaw: true,
  scoreHarmful: true,
  scoreNutrients: true,
  scoreDeclaration: true,
  scoreNeeds: true,
  scoreValue: true,
  layout: true,
  efSicherheit: true,
  layoutData: true,
  methodikVersion: true,
  priceClass: true,
  publishedAt: true,
  category: { select: { slug: true, shortName: true, animal: true } },
} satisfies Prisma.ReviewSelect;

export type ReviewCardData = Prisma.ReviewGetPayload<{ select: typeof reviewCardSelect }>;

export const blogCardSelect = {
  id: true,
  slug: true,
  title: true,
  excerpt: true,
  imageUrl: true,
  imageAlt: true,
  imageBlur: true,
  publishedAt: true,
} satisfies Prisma.BlogPostSelect;

export type BlogCardData = Prisma.BlogPostGetPayload<{ select: typeof blogCardSelect }>;

export function getLatestReviews(take = 10) {
  return prisma.review.findMany({ where: publishedWhere(), orderBy: { publishedAt: "desc" }, take, select: reviewCardSelect });
}

/** Neueste Änderung eines veröffentlichten Tests – Grundlage für das Jahr im Startseiten-Title. */
export const getNewestReviewUpdate = cache(async (): Promise<Date | null> => {
  const row = await prisma.review.findFirst({
    where: publishedWhere(),
    orderBy: { updatedAt: "desc" },
    select: { updatedAt: true },
  });
  return row?.updatedAt ?? null;
});

export function getLatestPosts(take = 5) {
  return prisma.blogPost.findMany({ where: publishedWhere(), orderBy: { publishedAt: "desc" }, take, select: blogCardSelect });
}

export function getCategories() {
  return prisma.category.findMany({ orderBy: { sortOrder: "asc" } });
}

export function getCategory(slug: string) {
  return prisma.category.findUnique({ where: { slug } });
}

/** Veröffentlichte Ergänzungsfutter-Tests Hund, für die Zweck-Tabellen auf dem Kategoriehub. */
export async function getErgaenzungsfutterHundReviews() {
  return prisma.review.findMany({
    where: { ...publishedWhere(), category: { slug: "ergaenzungsfuttermittel-hund" } },
    orderBy: [{ totalScore: "desc" }, { slug: "asc" }],
    select: {
      slug: true,
      title: true,
      brand: true,
      productName: true,
      keyword: true,
      totalScore: true,
      methodikVersion: true,
      pricePerDay: true,
      efPreisTagesdosisEur: true,
      bodyHtml: true,
      layoutData: true,
      category: { select: { slug: true } },
      wirkstoffe: { select: { name: true, mengeMgProTagesdosis: true }, orderBy: { sortOrder: "asc" } },
    },
  });
}

/** Nur Vercel-Preview. Produktion und lokale Läufe ohne VERCEL_ENV bleiben bei veröffentlichten Tests. */
export function previewDraftsEnabled(): boolean {
  return process.env.VERCEL_ENV === "preview";
}

export function getReviewBySlug(slug: string, options?: { includeDrafts?: boolean }) {
  const includeDrafts = options?.includeDrafts === true;
  return prisma.review.findFirst({
    where: includeDrafts ? { slug } : { slug, ...publishedWhere() },
    include: {
      category: true,
      studien: { orderBy: [{ wirkstoff: { sortOrder: "asc" } }, { createdAt: "asc" }], include: { wirkstoff: true } },
    },
  });
}

export function getPostBySlug(slug: string) {
  return prisma.blogPost.findFirst({ where: { slug: { in: blogSlugLookupKeys(slug) }, ...publishedWhere() } });
}

/** Produkte des Monats (Testsieger je Monat, manuelle Einträge überschreiben), neueste zuerst. */
export async function getProductOfMonthArchive() {
  const [reviews, manual] = await Promise.all([
    prisma.review.findMany({ where: { ...publishedWhere(), ...ohneMethodikV1() }, select: reviewCardSelect }),
    prisma.productOfMonth.findMany({ where: { review: { ...publishedWhere(), ...ohneMethodikV1() } }, include: { review: { select: reviewCardSelect } } }),
  ]);
  return buildMonthlyWinners(reviews, manual);
}

export async function getProductOfMonth() {
  return currentPom(await getProductOfMonthArchive());
}

/** Alle Startseiten-Kästen „Testsieger“ in der Reihenfolge von FEATURED_COMPARISONS (neuester zuerst). */
export async function getFeaturedComparisons() {
  if (FEATURED_COMPARISONS.length === 0) return [];
  const lookup = FEATURED_COMPARISONS.flatMap((c) => blogSlugLookupKeys(c.slug));
  const posts = await prisma.blogPost.findMany({
    where: { slug: { in: lookup }, ...publishedWhere() },
    select: { slug: true, imageUrl: true, imageAlt: true, imageBlur: true },
  });
  const bySlug = new Map(posts.map((p) => [p.slug, p]));
  return FEATURED_COMPARISONS.flatMap((c) => {
    const post = bySlug.get(c.slug) ?? bySlug.get(databaseBlogSlug(c.slug));
    return post ? [{ ...c, post }] : [];
  });
}

export type TickerEntry = { id: string; text: string; href: string | null; isWarning: boolean; date?: Date | null };

export async function getTickerEntries(): Promise<TickerEntry[]> {
  const now = new Date();
  const [manual, reviews, posts] = await Promise.all([
    prisma.tickerItem.findMany({
      where: { active: true, OR: [{ expiresAt: null }, { expiresAt: { gt: now } }] },
      orderBy: [{ isWarning: "desc" }, { createdAt: "desc" }],
      take: 5,
    }),
    prisma.review.findMany({ where: publishedWhere(), orderBy: { publishedAt: "desc" }, take: 3, select: { id: true, slug: true, title: true, totalScore: true, publishedAt: true, category: { select: { slug: true } } } }),
    prisma.blogPost.findMany({ where: publishedWhere(), orderBy: { publishedAt: "desc" }, take: 2, select: { id: true, slug: true, title: true, publishedAt: true } }),
  ]);
  return [
    ...manual.map((m) => ({ id: m.id, text: m.text, href: m.href, isWarning: m.isWarning, date: m.createdAt })),
    ...reviews.map((r) => ({ id: r.id, text: neuerTestText(r.title, r.totalScore), href: `/${r.category.slug}/${r.slug}`, isWarning: false, date: r.publishedAt })),
    ...posts.map((p) => ({ id: p.id, text: `Fachblog: ${p.title}`, href: blogPath(p.slug), isWarning: false, date: p.publishedAt })),
  ];
}

/**
 * Verwandte Tests, thematisch passend:
 * 1. von Hand gewählte Tests (Slugs aus layoutData.aehnlicheTests) in dieser Reihenfolge,
 * 2. dann die Tests derselben Kategorie mit den meisten gemeinsamen Stichwörtern (keywords, keyword, Titelwörter),
 * 3. fehlt jede Überschneidung, die Nachbarn in der Punkte-Rangliste (ringförmig, damit jeder Test Links bekommt).
 */
export async function getRelatedReviews(categoryId: string, excludeId: string, take = 3, opts: { slugs?: readonly string[] } = {}) {
  const handSlugs = [...new Set(opts.slugs ?? [])].slice(0, take);
  const hand = handSlugs.length
    ? await prisma.review.findMany({ where: { slug: { in: handSlugs }, id: { not: excludeId }, ...publishedWhere(), ...ohneMethodikV1() }, select: reviewCardSelect })
    : [];
  const handSorted = handSlugs.flatMap((s) => hand.find((x) => x.slug === s) ?? []);
  const rest = take - handSorted.length;
  if (rest <= 0) return handSorted.slice(0, take);

  const ranking = await prisma.review.findMany({
    where: { ...publishedWhere(), ...ohneMethodikV1(), categoryId },
    orderBy: [{ totalScore: "desc" }, { id: "asc" }],
    select: { id: true, title: true, keyword: true, keywords: true },
  });
  const taken = new Set([excludeId, ...handSorted.map((x) => x.id)]);
  const self = ranking.find((r) => r.id === excludeId);
  const themed = self ? themedNeighborIds(self, ranking.filter((r) => !taken.has(r.id)), rest) : [];
  const ids = themed.length >= rest ? themed : [...themed, ...relatedNeighborIds(ranking.map((r) => r.id).filter((id) => !themed.includes(id) && (id === excludeId || !handSorted.some((h) => h.id === id))), excludeId, rest - themed.length)];
  if (!ids.length) return handSorted;
  const rows = await prisma.review.findMany({ where: { id: { in: ids } }, select: reviewCardSelect });
  const byId = new Map(rows.map((r) => [r.id, r]));
  return [...handSorted, ...ids.flatMap((id) => byId.get(id) ?? [])];
}

/** Ring-Nachbarn: einer davor, dann die folgenden. Ergebnis nach Punkten absteigend wie die Rangliste. */
export function relatedNeighborIds(ranked: string[], selfId: string, take = 3): string[] {
  const others = ranked.filter((id) => id !== selfId);
  if (others.length <= take) return others;
  const i = ranked.indexOf(selfId);
  if (i < 0) return others.slice(0, take);
  const n = ranked.length;
  const picked: number[] = [];
  for (const offset of [-1, ...Array.from({ length: take - 1 }, (_, k) => k + 1)]) {
    picked.push((((i + offset) % n) + n) % n);
  }
  return picked.sort((a, b) => a - b).map((idx) => ranked[idx]);
}

export async function findRedirect(path: string) {
  return prisma.redirect.findUnique({ where: { fromPath: path } });
}

/**
 * Löst einen (ggf. alten) Test-Slug zur aktuellen URL auf – auch über Slug-Weiterleitungen aus dem Admin (/tests/<alt> → /tests/<neu>).
 */
export async function resolveReviewPath(slug: string): Promise<string | null> {
  let current = slug;
  for (let hop = 0; hop < 5; hop++) {
    const r = await prisma.review.findFirst({ where: { slug: current, ...publishedWhere() }, select: { slug: true, category: { select: { slug: true } } } });
    if (r) return `/${r.category.slug}/${r.slug}`;
    const red = await prisma.redirect.findUnique({ where: { fromPath: `/tests/${current}` } });
    const next = red?.toPath.match(/^\/tests\/([a-z0-9-]+)$/)?.[1];
    if (!next || next === current) return red?.toPath ?? null;
    current = next;
  }
  return null;
}

/** Je Kategorie: Anzahl veröffentlichter Tests und der bestbewertete Test (für interne Verlinkung auf der Startseite). */
export async function getCategoryLeaders() {
  const categories = await getCategories();
  return Promise.all(
    categories.map(async (c) => {
      const where = { ...publishedWhere(), categoryId: c.id };
      const [count, top] = await Promise.all([
        prisma.review.count({ where }),
        prisma.review.findFirst({ where: { ...where, ...ohneMethodikV1() }, orderBy: [{ totalScore: "desc" }, { publishedAt: "desc" }], select: { slug: true, brand: true, productName: true, totalScore: true } }),
      ]);
      return { ...c, count, top };
    }),
  );
}

export function getHomeFaq(take = 4) {
  return prisma.faqItem.findMany({ orderBy: { sortOrder: "asc" }, take });
}

/** Anzahl veröffentlichter Tests und Beiträge. cache(): Startseiten-Meta und Seite teilen sich eine Abfrage. */
export const getPublishedCounts = cache(async function getPublishedCounts() {
  const [tests, posts] = await Promise.all([prisma.review.count({ where: publishedWhere() }), prisma.blogPost.count({ where: publishedWhere() })]);
  return { tests, posts };
});

/** Chronologisch vorheriger veröffentlichter Beitrag; beim ältesten der neueste (Ring). */
export async function getPreviousPost(postId: string) {
  const ids = await prisma.blogPost.findMany({
    where: publishedWhere(),
    orderBy: [{ publishedAt: "desc" }, { id: "asc" }],
    select: { id: true },
  });
  if (ids.length < 2) return null;
  const i = ids.findIndex((r) => r.id === postId);
  if (i < 0) return null;
  const prevId = ids[(i + 1) % ids.length].id;
  return prisma.blogPost.findUnique({ where: { id: prevId }, select: blogCardSelect });
}

/**
 * Zahlen für die Hub-Texte. Gleiche Quelle wie die sichtbaren Zähler: veröffentlichte Tests je Kategorie
 * (wie „N Tests gefunden“ ohne Filter) und veröffentlichte Beiträge (wie die Blog-Liste, die bis 100 Einträge zeigt).
 */
export const getHubCounts = cache(async function getHubCounts() {
  const [cats, tests, posts] = await Promise.all([
    prisma.category.findMany({ select: { id: true, slug: true } }),
    prisma.review.groupBy({ by: ["categoryId"], where: publishedWhere(), _count: { _all: true } }),
    prisma.blogPost.count({ where: publishedWhere() }),
  ]);
  const per = (slug: string) => {
    const id = cats.find((c) => c.slug === slug)?.id;
    return tests.find((r) => r.categoryId === id)?._count._all ?? 0;
  };
  return {
    alleinHund: per("alleinfuttermittel-hund"),
    alleinKatze: per("alleinfuttermittel-katze"),
    ergHund: per("ergaenzungsfuttermittel-hund"),
    ergKatze: per("ergaenzungsfuttermittel-katze"),
    tests: tests.reduce((s, r) => s + r._count._all, 0),
    posts,
  };
});
