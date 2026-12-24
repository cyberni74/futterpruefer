import { beforeEach, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { Prisma } from "@/generated/prisma/client";

const findMany = vi.hoisted(() => vi.fn());
const groupBy = vi.hoisted(() => vi.fn());
vi.mock("@/lib/db", () => ({ prisma: { review: { findMany, groupBy } } }));

import { ReviewListing } from "./review-listing";
import type { ReviewFilters } from "@/lib/filters";

const base = { sort: "punkte", tier: null, min: 0, marke: null, seite: 1 } as const;

function filters(preis: ReviewFilters["preis"]): ReviewFilters {
  return { ...base, preis };
}

function card(id: string, title: string, pricePerKg: unknown, layoutData: unknown) {
  return {
    id, slug: id, title, brand: "Alpha", productName: title, keyword: "", teaser: "Teaser",
    imageUrl: null, imageAlt: "", imageBlur: null, totalScore: 70, scoreHarmful: 15,
    priceClass: "MITTEL" as const, publishedAt: new Date("2026-10-01T10:00:00Z"),
    category: { slug: "alleinfuttermittel-hund", shortName: "Alleinfutter", animal: "HUND" as const },
    pricePerKg, layoutData,
  };
}

const mitKg = card("mitkgid1", "Mit Kilopreis", 6.4, null);
const mitRechner = card("rechner1", "Mit Preisrechner", null, { preisrechner: { preis: 19 } });
const ohne = card("ohneid01", "Ohne Preisquelle", null, { kennzahlen: [{ wert: "14 kg", label: "Packung" }] });

beforeEach(() => {
  findMany.mockReset();
  groupBy.mockReset();
  groupBy.mockResolvedValue([{ brand: "Alpha", _count: { _all: 2 } }, { brand: "Beta", _count: { _all: 1 } }]);
  findMany.mockImplementation(async () => [mitKg, mitRechner, ohne]);
});

function listCall() {
  const call = findMany.mock.calls.map((c) => c[0] as { take?: number; where?: unknown; select?: unknown })[0];
  if (!call) throw new Error("Listenabfrage fehlt");
  return call;
}

describe("ReviewListing Preisklasse", () => {
  it("ohne Filter bleiben Tests ohne Preisquelle in der Liste", async () => {
    const html = renderToStaticMarkup(await ReviewListing({ basePath: "/tests", filters: filters(null) }));
    expect(html).toContain("Mit Kilopreis");
    expect(html).toContain("Mit Preisrechner");
    expect(html).toContain("Ohne Preisquelle");
    expect(html).toContain("3 Tests gefunden");
    expect(listCall().take).toBeUndefined();
    expect(listCall().where).not.toHaveProperty("OR");
    expect(JSON.stringify(listCall().where)).not.toContain("priceClass");
  });

  it("jeder Preisklassen-Filter schließt Tests ohne Preisquelle aus", async () => {
    const html = renderToStaticMarkup(await ReviewListing({ basePath: "/hundefutter", filters: filters("MITTEL"), categoryId: "cat1" }));
    expect(html).toContain("Mit Kilopreis");
    expect(html).toContain("Mit Preisrechner");
    expect(html).not.toContain("Ohne Preisquelle");
    expect(html).toContain("2 Tests gefunden");
    const where = listCall().where as { AND: [Record<string, unknown>, { priceClass: string; OR: unknown[] }] };
    expect(where.AND[0]).toMatchObject({ categoryId: "cat1" });
    expect(where.AND[1]).toEqual({
      priceClass: "MITTEL",
      OR: [{ pricePerKg: { not: null } }, { layoutData: { not: Prisma.AnyNull } }],
    });
    expect(listCall().take).toBeUndefined();
    expect(listCall().select).toMatchObject({ pricePerKg: true, layoutData: true });
  });
});

describe("ReviewListing Seiten", () => {
  const viele = Array.from({ length: 170 }, (_, i) => card(`id${String(i).padStart(6, "0")}`, `Test Nr ${i + 1}`, 5, null));
  beforeEach(() => findMany.mockImplementation(async () => viele));

  it("zeigt die echte Gesamtzahl (170) und 24 Tests auf Seite 1, nicht mehr 120 gesamt", async () => {
    const html = renderToStaticMarkup(await ReviewListing({ basePath: "/tests", filters: filters(null) }));
    expect(html).toContain("170 Tests gefunden · Anzeige 1–24");
    expect((html.match(/Test Nr \d+/g) ?? []).length).toBeGreaterThanOrEqual(24);
    expect(html).toContain("Test Nr 1<");
    expect(html).not.toContain("Test Nr 25<");
    expect(html).toContain('aria-label="Seitennavigation"');
    expect(html).toContain('href="/tests?seite=2"');
    expect(html).toContain('href="/tests?seite=8"');
    expect(html).not.toContain("seite=9");
  });
  it("letzte Seite enthält den Rest und die Reihenfolge der Liste bleibt unverändert", async () => {
    const html = renderToStaticMarkup(await ReviewListing({ basePath: "/tests", filters: { ...filters(null), seite: 8 } }));
    expect(html).toContain("Anzeige 169–170");
    expect(html).toContain("Test Nr 169<");
    expect(html).toContain("Test Nr 170<");
    expect(html).not.toContain("Test Nr 168<");
    expect(html).toContain('aria-current="page"');
  });
  it("Seite außerhalb des Bereichs wird auf die letzte Seite begrenzt; Filter bleiben in den Links", async () => {
    const html = renderToStaticMarkup(await ReviewListing({ basePath: "/tests", filters: { ...filters(null), seite: 99, marke: "Alpha", min: 50 } }));
    expect(html).toContain("Anzeige 169–170");
    expect(html).toContain("marke=Alpha");
    expect(html).toContain("min=50");
  });
  it("Preisfilter: keine Kappung bei 120, alle Treffer mit Preisquelle werden gezählt", async () => {
    const html = renderToStaticMarkup(await ReviewListing({ basePath: "/tests", filters: filters("MITTEL") }));
    expect(html).toContain("170 Tests gefunden");
  });
  it("Markenfilter zeigt Schreibvarianten einmal", async () => {
    groupBy.mockResolvedValue([{ brand: "Leonardo", _count: { _all: 2 } }, { brand: "LEONARDO", _count: { _all: 1 } }, { brand: "Beta", _count: { _all: 1 } }]);
    const html = renderToStaticMarkup(await ReviewListing({ basePath: "/tests", filters: filters(null) }));
    expect((html.match(/<option value="Leonardo">/g) ?? []).length).toBe(1);
    expect(html).not.toContain('<option value="LEONARDO">');
  });
});
