import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { FAQ, META_DESCRIPTION, META_TITLE, PATH, PRODUKTE, QUELLEN, UNBESTAETIGT, WIRKSTOFFE_20KG, noteFuerPunkte } from "./beruhigungsmittel-hund";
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
    expect(PRODUKTE.map((p) => p.summe)).toEqual([43, 45, 35]);
  });
  it("keine Rangfolge: alphabetisch nach Marke, kein Rangfeld, ADAPTIL unbestätigt", () => {
    expect(PRODUKTE.map((p) => p.marke)).toEqual(["ADAPTIL", "mammaly", "Tierliebhaber"]);
    for (const p of PRODUKTE) expect(Object.keys(p)).not.toContain("platz");
    expect(PRODUKTE.map((p) => p.unbestaetigt)).toEqual([true, false, false]);
    expect(PRODUKTE[0].status).toBe(UNBESTAETIGT);
    expect(UNBESTAETIGT).toBe("unbestätigt (Originaletikett, EAN und Nettomasse fehlen)");
    expect(PRODUKTE[0].asin).toBe("B0HJHF7PZS");
  });
  it("Noten folgen der Formel (51 = 4,0, 34 = 5,0)", () => {
    for (const p of PRODUKTE) expect(noteFuerPunkte(p.summe), p.kurz).toBe(p.note);
  });
  it("Tageskosten folgen aus Preis und Fütterungstabelle", () => {
    const [a, m, t] = PRODUKTE;
    expect([2, 4, 8].map((n) => eur((37.99 / 120) * n))).toEqual([m.eurTag.kg10, m.eurTag.kg20, m.eurTag.kg30]);
    expect([1, 2, 2].map((n) => eur((24.99 / 30) * n))).toEqual([a.eurTag.kg10, a.eurTag.kg20, a.eurTag.kg30]);
    expect([4, 6, 8].map((n) => eur((23.9 / 160) * n))).toEqual([t.eurTag.kg10, t.eurTag.kg20, t.eurTag.kg30]);
    for (const p of PRODUKTE) expect(p.dosis.map((d) => d.eurTag)).toEqual([p.eurTag.kg10, p.eurTag.kg20, p.eurTag.kg30]);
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
  it("keine Rangfolge-Begriffe im Inhalt", () => {
    for (const src of [page, data]) expect(src).not.toMatch(/Bestplatziert|bestplatziert|Platz [123]\b|Testsieger|Sieger|ItemListOrderDescending|position:/);
    expect(page).toContain("ItemListUnordered");
    expect(page).toContain("Eine Rangfolge leiten wir nicht ab");
  });
  it("ADAPTIL: dreifacher Widerspruch vollständig, Werte mit * gekennzeichnet", () => {
    for (const t of ["Dreifacher Widerspruch bei ADAPTIL", "Deklaration:", "Nettomasse:", "Dosierung:", "5.880 mg/kg", "29.400 / 6.000 / 4.900 mg/kg", "„60.0 gramm“", "„Artikelgewicht 120 g“", "277,67 €/1 kg", "71F0+Kcp9BL", "G94020B", "kein bestätigtes Originaletikett"]) expect(page, t).toContain(t);
    expect(page).toContain("stern(p,");
    expect(data).toMatch(/Alle Werte dieser Tabelle: unbestätigt/);
  });
  it("Herstelleraussagen zu 30 Minuten / 4 Stunden / Langzeit sind keine erwiesene Wirkdauer", () => {
    expect(page).toContain("Solche situationsbezogenen Aussagen zu 30 Minuten, Langzeitwirkung oder 4 Stunden sind Herstelleraussagen und keine erwiesene Wirkdauer.");
    expect(page).toContain("ist eine Herstelleraussage zur Anwendung und keine erwiesene Wirkdauer");
  });
  it("Tageskosten-Satz wortgetreu", () => {
    expect(page).toContain("Nach der Dosierung aus dem Amazon-Bild hat Tierliebhaber die niedrigsten Tageskosten (ADAPTIL-Dosierung unbestätigt)");
    expect(page).not.toContain("Damit ist Tierliebhaber pro Tag am günstigsten");
  });
  it("FAQ: QA-2-Fassung, Rangfolge-Satz, ADAPTIL unbestätigt", () => {
    expect(FAQ[0].question).toBe("Welches Ergebnis haben die Beruhigungsmittel für Hunde im Test?");
    expect(FAQ[0].answer).toContain("Eine Rangfolge leiten wir nicht ab");
    expect(FAQ[3].answer).toContain("ADAPTIL-Wert unbestätigt (Originaletikett, EAN und Nettomasse fehlen)");
    expect(FAQ[5].answer).toContain("bleibt unverändert");
  });
  it("Quellenherkunft und C-1-Status stehen auf der Seite", () => {
    expect(page).toContain("Quellenherkunft:");
    expect(page).toContain("Es bestehen keine geschäftlichen Beziehungen zu Animagus GmbH (Tierliebhaber), mammaly oder Ceva (ADAPTIL)");
    expect(QUELLEN.some((q) => q.text.includes("ARA-Live-Prüfung"))).toBe(true);
  });
});
