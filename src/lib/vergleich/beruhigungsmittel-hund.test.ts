import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { FAQ, META_DESCRIPTION, META_TITLE, PATH, PRODUKTE, QUELLEN, WIRKSTOFFE_20KG, noteFuerPunkte } from "./beruhigungsmittel-hund";
import { sitemapEntries } from "../sitemap-entries";

const root = process.cwd();
const page = readFileSync(path.join(root, "src/app/(site)/vergleich/beruhigungsmittel-hund/page.tsx"), "utf8");
const data = readFileSync(path.join(root, "src/lib/vergleich/beruhigungsmittel-hund.ts"), "utf8");
const eur = (n: number) => (Math.round(n * 100 + 1e-9) / 100).toFixed(2).replace(".", ",") + " €";

describe("Vergleich Beruhigungsmittel Hund: Zahlen", () => {
  it("Punktesummen, Reihenfolge und Maxima stimmen", () => {
    for (const p of PRODUKTE) {
      expect(p.kriterien.reduce((s, k) => s + k.punkte, 0), p.kurz).toBe(p.summe);
      expect(p.kriterien.map((k) => k.max)).toEqual([20, 30, 20, 15, 5, 10]);
      for (const k of p.kriterien) expect(k.punkte).toBeLessThanOrEqual(k.max);
      expect(p.ampel).toBe("Rot");
    }
    expect(PRODUKTE.map((p) => p.summe)).toEqual([45, 43, 35]);
    expect(PRODUKTE.map((p) => p.platz)).toEqual([1, 2, 3]);
  });
  it("Noten folgen der Formel (51 = 4,0, 34 = 5,0)", () => {
    for (const p of PRODUKTE) expect(noteFuerPunkte(p.summe), p.kurz).toBe(p.note);
  });
  it("Tageskosten folgen aus Preis und Fütterungstabelle", () => {
    const [m, a, t] = PRODUKTE;
    expect([2, 4, 8].map((n) => eur((37.99 / 120) * n))).toEqual([m.eurTag.kg10, m.eurTag.kg20, m.eurTag.kg30]);
    expect([1, 2, 2].map((n) => eur((24.99 / 30) * n))).toEqual([a.eurTag.kg10, a.eurTag.kg20, a.eurTag.kg30]);
    expect([4, 6, 8].map((n) => eur((23.9 / 160) * n))).toEqual([t.eurTag.kg10, t.eurTag.kg20, t.eurTag.kg30]);
    expect([m, a, t].map((p) => p.dosis.map((d) => d.eurTag))).toEqual([[m.eurTag.kg10, m.eurTag.kg20, m.eurTag.kg30], [a.eurTag.kg10, a.eurTag.kg20, a.eurTag.kg30], [t.eurTag.kg10, t.eurTag.kg20, t.eurTag.kg30]]);
  });
  it("Wirkstoffmengen: Tryptophan je Tag aus mg/kg und Gramm je Tag", () => {
    // mammaly: 5,83 g/Tag (2 Snacks à 2,92 g) × 43,1 mg/g ≈ 251 mg; 4 Snacks ≈ 503 mg
    expect(Math.round(5.83 * 43.1)).toBe(251);
    expect(Math.round(11.67 * 43.1)).toBe(503);
    expect(Math.round(13.13 * 40)).toBe(525);
    expect(WIRKSTOFFE_20KG[0].tierliebhaber).toContain("525 mg");
  });
});

describe("Vergleich Beruhigungsmittel Hund: Vorgaben", () => {
  it("Meta: Titel 48, Beschreibung höchstens 160 Zeichen", () => {
    expect(META_TITLE.length).toBe(48);
    expect(META_DESCRIPTION.length).toBeLessThanOrEqual(160);
  });
  it("kein Affiliate: weder Amazon-Link mit Tag noch Offer", () => {
    for (const src of [page, data]) {
      expect(src).not.toMatch(/cyberni7400|tag=|amzn\.to|\/dp\//);
      expect(src).not.toMatch(/"offers?"|@type["']?: ?["']Offer/);
    }
    for (const q of QUELLEN) if (q.href?.includes("amazon")) expect(q.href).not.toMatch(/tag=|\/dp\//);
  });
  it("noindex im Metadata, X-Robots-Tag in der Config, nicht in der Sitemap", () => {
    expect(page).toContain("robots: { index: false");
    expect(readFileSync(path.join(root, "next.config.ts"), "utf8")).toMatch(/\/vergleich\/beruhigungsmittel-hund[\s\S]{0,120}X-Robots-Tag[\s\S]{0,40}noindex/);
    const paths = sitemapEntries({ categories: [{ slug: "ergaenzungsfuttermittel-hund" }], reviews: [], posts: [], lexikon: [], glossary: [] }).map((e) => e.path);
    expect(paths).not.toContain(PATH);
  });
  it("rein dateibasiert: keine DB-, Storage- oder Formular-Zugriffe", () => {
    for (const src of [page, data]) expect(src).not.toMatch(/prisma|supabase|@\/lib\/db|"use server"|<form|fetch\(|process\.env/i);
    expect(page).toContain('dynamic = "force-static"');
  });
  it("interne Links: kein doppelter Bindestrich, nur relative Pfade zur eigenen Domain", () => {
    const links = [...page.matchAll(/href="(\/[^"]*)"/g)].map((m) => m[1]);
    expect(links.length).toBeGreaterThan(10);
    for (const l of links) expect(l, l).not.toMatch(/--|futterprüfer|punycode/i);
    expect(links).toContain("/ergaenzungsfuttermittel-hund/tierliebhaber-chillout-drops");
    expect(links).toContain("/ergaenzungsfuttermittel-hund/mammaly-relax-time-test");
    expect(page).not.toMatch(/https?:\/\/(www\.)?futterpr/i);
  });
  it("RP-Feinschliff: „haben wir nicht gefunden“ statt „fehlen“", () => {
    expect(page).toContain("Studien zu den fertigen Rezepturen haben wir nicht gefunden.");
    expect(page).not.toContain("Studien zu den fertigen Rezepturen fehlen");
  });
  it("Legacy-Einzeltests bleiben unverändert: 43 (Tierliebhaber) und 53 (mammaly)", () => {
    expect(page).toMatch(/kam auf 43\/100 Punkte, Rot, nach Methodik Version 1/);
    expect(page).toMatch(/kam auf 53\/100 Punkte \(Gelb\)/);
  });
  it("FAQ: sieben Fragen, Sie-Ansprache, kein „du“", () => {
    expect(FAQ).toHaveLength(7);
    for (const t of [page, data]) expect(t).not.toMatch(/\b(du|dein|deine|dir|dich)\b/i);
  });
  it("keine Punycode-Domain im Inhalt", () => {
    expect(page + data).not.toMatch(/xn--/i);
  });
});
