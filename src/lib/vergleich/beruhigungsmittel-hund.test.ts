import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { FAQ, META_DESCRIPTION, META_TITLE, PACKUNGEN, PATH, PREIS_HINWEIS, PRODUKTE, QUELLEN, WIRKSTOFFE_20KG, noteFuerPunkte } from "./beruhigungsmittel-hund";
import { sitemapEntries } from "../sitemap-entries";

const root = process.cwd();
const page = readFileSync(path.join(root, "src/app/(site)/vergleich/beruhigungsmittel-hund/page.tsx"), "utf8");
const data = readFileSync(path.join(root, "src/lib/vergleich/beruhigungsmittel-hund.ts"), "utf8");
const cfg = readFileSync(path.join(root, "next.config.ts"), "utf8");
const euro = (s: string) => Number(s.replace(/[^\d,]/g, "").replace(",", "."));
const [dog1, mammaly] = PRODUKTE;

describe("Vergleich Beruhigungsmittel Hund (Duell DOG1 vs. mammaly): Zahlen", () => {
  it("genau zwei Produkte alphabetisch, keine Rangfelder, Status vorläufig/unbestätigt", () => {
    expect(PRODUKTE).toHaveLength(2);
    expect(PRODUKTE.map((p) => p.marke)).toEqual(["DOG1", "mammaly"]);
    expect(PRODUKTE.map((p) => p.asin)).toEqual(["B0FXMYKN1H", "B09YCYN89Y"]);
    expect(PRODUKTE.map((p) => p.unbestaetigt)).toEqual([true, false]);
    for (const p of PRODUKTE) expect(Object.keys(p)).not.toContain("platz");
  });
  it("Punktesummen, Maxima, Ampel und Noten stimmen", () => {
    expect(PRODUKTE.map((p) => p.summe)).toEqual([40, 45]);
    for (const p of PRODUKTE) {
      expect(p.kriterien.reduce((s, k) => s + k.punkte, 0), p.kurz).toBe(p.summe);
      expect(p.kriterien.map((k) => k.max)).toEqual([20, 30, 20, 15, 5, 10]);
      for (const k of p.kriterien) expect(k.punkte).toBeLessThanOrEqual(k.max);
      expect(p.ampel).toBe("Rot");
      expect(noteFuerPunkte(p.summe), p.kurz).toBe(p.note);
    }
    expect(PRODUKTE.map((p) => `${p.note} ${p.notenwort}`)).toEqual(["4,6 mangelhaft", "4,4 ausreichend"]);
  });
  it("Tageskosten folgen aus Preis, Stückzahl und Fütterungstabelle (kaufmännisch, ±0,005)", () => {
    const stueck = { dog1: [2, 4, 6, 8], mammaly: [2, 4, 8, 8] } as const;
    for (const [p, key] of [[dog1, "dog1"], [mammaly, "mammaly"]] as const) {
      const { preis, stueck: n } = PACKUNGEN[key];
      const soll = stueck[key].map((s) => (preis / n) * s);
      const ist = [p.eurTag.kg10, p.eurTag.kg20, p.eurTag.kg30, p.eurTag.kg40].map(euro);
      ist.forEach((v, i) => expect(Math.abs(v - soll[i]), `${p.kurz} ${i}`).toBeLessThanOrEqual(0.0051));
      const aus = [p.tagesdosis.kg10, p.tagesdosis.kg20, p.tagesdosis.kg30, p.tagesdosis.kg40];
      aus.forEach((t, i) => {
        expect(t).toContain(`${p.eurTag[["kg10", "kg20", "kg30", "kg40"][i] as "kg10"]}/Tag`);
        expect(t.startsWith(`${stueck[key][i]} Stk`), t).toBe(true);
        const tage = Number(t.match(/([\d,]+) Tage/)![1].replace(",", "."));
        expect(Math.abs(tage - n / stueck[key][i])).toBeLessThan(0.06);
      });
    }
  });
  it("Wirkstoffmengen: Tryptophan je Tag (20 kg)", () => {
    expect(Math.round(8 * 40)).toBe(320); // DOG1: 8 g × 40 mg/g
    expect(Math.round(11.67 * 43.1)).toBe(503); // mammaly: 11,67 g × 43,1 mg/g
    expect(WIRKSTOFFE_20KG[0].dog1).toContain("320 mg");
    expect(WIRKSTOFFE_20KG[0].mammaly).toContain("503 mg");
  });
});

describe("Vergleich Beruhigungsmittel Hund (Duell DOG1 vs. mammaly): Vorgaben", () => {
  it("Meta: Titel höchstens 60 Zeichen, Beschreibung höchstens 155, keine Topseller-Sprache", () => {
    expect(META_TITLE.length).toBeLessThanOrEqual(60);
    expect(META_DESCRIPTION.length).toBeLessThanOrEqual(155);
    expect(META_TITLE + META_DESCRIPTION).not.toMatch(/Topseller|meistverkauft/i);
  });
  it("Tierliebhaber, ADAPTIL und Doppelherz kommen nirgends vor (Daten, Seite, Quellen, FAQ)", () => {
    const alles = [page, data, JSON.stringify(QUELLEN), JSON.stringify(FAQ), JSON.stringify(PRODUKTE)].join("\n");
    expect(alles).not.toMatch(/tierliebhaber|chillout|B0BXB66DTY|adaptil|doppelherz|B0HJHF7PZS|express calm|ceva|tierdocshop|newpharma|tierarzt24|maxi ?zoo|B0FLB524R7/i);
  });
  it("keine Rang-, Sieger- oder Topseller-Begriffe", () => {
    for (const src of [page, data]) {
      expect(src).not.toMatch(/Topseller|meistverkauft|Bestplatziert|bestplatziert|Platz [123]\b|Testsieger|ItemListOrderDescending|[Ee]mpfohlen/);
    }
    expect(page).toContain("ItemListUnordered");
    expect(page).toContain("keine Rangfolge");
  });
  it("JSON-LD: Product ohne Review/Rating/Offer, ItemList ohne position", () => {
    expect(page).not.toContain("productReviewJsonLd");
    expect(page).not.toMatch(/totalScore|reviewRating|ratingValue|aggregateRating|"review"|review:|offers?:|@type":\s*"Offer"|position:/);
    expect(page).toMatch(/"@type": "Product", name: p\.kurz, brand:/);
  });
  it("Einengende Formulierung zu Wirksamkeitsstudien und Deklarationsvergleich", () => {
    expect(page).toContain("Peer-reviewte Wirksamkeitsstudien zu den fertigen Rezepturen haben wir nicht verifiziert");
    expect(page).toContain("Deklarations- und Produktvergleich");
    expect(page).not.toMatch(/Studien zu den fertigen Rezepturen (haben wir nicht gefunden|fehlen)/);
  });
  it("kein Affiliate: weder Tag noch Amazon-Link noch Offer", () => {
    for (const src of [page, data]) expect(src).not.toMatch(/cyberni7400|tag=|amzn\.to|\/dp\//);
    for (const q of QUELLEN) if (q.href?.includes("amazon")) expect(q.href).not.toMatch(/tag=|\/dp\//);
  });
  it("indexierbar für Produktion: kein noindex im Metadata/Config, force-static, in der Sitemap", () => {
    expect(page).not.toContain("robots: { index: false");
    expect(page).toContain('dynamic = "force-static"');
    expect(cfg).not.toMatch(/\/vergleich\/beruhigungsmittel-hund[\s\S]{0,120}noindex/);
    const paths = sitemapEntries({ categories: [{ slug: "ergaenzungsfuttermittel-hund" }], reviews: [], posts: [], lexikon: [], glossary: [] }).map((e) => e.path);
    expect(paths).toContain(PATH);
  });
  it("rein dateibasiert: keine DB-, Storage- oder Formular-Zugriffe", () => {
    for (const src of [page, data]) expect(src).not.toMatch(/prisma|supabase|@\/lib\/db|"use server"|<form|fetch\(|process\.env/i);
  });
  it("interne Links: relativ, kein doppelter Bindestrich, keine Punycode-URL", () => {
    const links = [...page.matchAll(/href="(\/[^"]*)"/g)].map((m) => m[1]);
    expect(links.length).toBeGreaterThan(8);
    for (const l of links) expect(l, l).not.toMatch(/--/);
    for (const l of ["/ergaenzungsfuttermittel-hund/mammaly-relax-time-test", "/lexikon/inulin", "/lexikon/suesskartoffel", "/lexikon/bierhefe", "/blog/insektenprotein-hundefutter"]) expect(links).toContain(l);
    expect(page + data).not.toMatch(/xn--|https?:\/\/(www\.)?futterpr/i);
  });
  it("Alt-Test mammaly 53 bleibt unverändert genannt", () => {
    expect(page).toMatch(/kam auf 53\/100 Punkte \(Gelb\), bewertet nach den sechs Kriterien der Alt-Methodik/);
  });
  it("DOG1, DLG, NaPeMa, keine pauschale Negativerklärung", () => {
    for (const t of ["Angst- und Zwangsstörungen", "[sic]", "mind. 4 Wochen täglich füttern", "057697 V3", "nur Seite 1 von 8", "68 Teilnehmer", "170 Teilnehmer", "Natural Petfood Manufacture GmbH", "keine Bestätigung einer gesellschaftsrechtlichen Verbindung", "40 kg"]) expect(page, t).toContain(t);
    expect((page + data).replace("Zu den Herstellern NutriPet GmbH (DOG1) und Peturo GmbH (mammaly) sowie zum Lohnhersteller Natural Petfood Manufacture GmbH (NaPeMa) bestehen nach unserer Prüfung keine geschäftlichen Beziehungen.", "")).not.toMatch(/keine geschäftlichen Beziehungen|Es bestehen keine/);
    expect(page).toContain("Zu den Herstellern NutriPet GmbH (DOG1) und Peturo GmbH (mammaly) sowie zum Lohnhersteller Natural Petfood Manufacture GmbH (NaPeMa) bestehen nach unserer Prüfung keine geschäftlichen Beziehungen.");
  });
  it("FAQ: acht Fragen, DLG-Frage, Rangfolge-Satz, kein „du“", () => {
    expect(FAQ).toHaveLength(8);
    expect(FAQ[0].answer).toContain("eine Rangfolge leiten wir nicht ab");
    expect(FAQ.some((f) => f.question.startsWith("Ist das DLG-Siegel bei mammaly"))).toBe(true);
    for (const t of [page, data]) expect(t).not.toMatch(/\b(du|dein|deine|dir|dich)\b/i);
  });
  it("Wirkdauer-Aussagen sind Herstelleraussagen", () => {
    expect(page).toContain("sind Herstelleraussagen und keine erwiesene Wirkdauer");
  });
  it("keine privaten Orts-/PLZ-Angaben (generisch); Preisstand nennt Deutschland", () => {
    for (const [name, src] of [["page", page], ["data", data]] as const) {
      expect(src, name).not.toMatch(/lieferort|wohnort|\bplz\b/i);
      expect(src, name).not.toMatch(/\b\d{5}\s+[A-ZÄÖÜ][a-zäöüß-]+/);
    }
    expect(data).toContain("Amazon.de Deutschland");
    expect(PREIS_HINWEIS).toContain("Amazon.de Deutschland");
  });
  it("Vergleichstest-Layout: Bausteine, Tachos, Kriterien-Balken, Akkordeons, CSS", () => {
    expect(page).toContain('import "@/styles/vergleichstest.css"');
    expect(page).toMatch(/import \{ ScoreRing \} from "@\/components\/score-ring"/);
    expect(page).toMatch(/import \{ CriteriaBars[^}]*\} from "@\/components\/criteria-bars"/);
    expect(page).toMatch(/import \{ Reveal \} from "@\/components\/reveal"/);
    for (const c of ["fp-box vt-verdict", "vt-gauges", "vt-gauge-card vt-schlecht", "vt-ampel vt-ampel-schlecht", "fp-box vt-table-box", 'table className="vt-table', "fp-box vt-method", "fp-box vt-card vt-schlecht", "vt-card-head", "vt-card-meta", "vt-facts", "vt-procon", "vt-pro", "vt-con", "fp-box vt-merk", "fp-box vt-warn", "fp-box vt-fazit", "fp-box vt-detail", "fp-box vt-faq", "fp-box vt-sources", 'details className="vt-acc"']) expect(page, c).toContain(c);
    expect(page).toContain("<ScoreRing score={p.summe}");
    expect(page).toContain("<CriteriaBars");
    expect(page).not.toMatch(/vt-podium|vt-pod\b|vt-card-top|Medaille|Podium/i);
    expect(page).not.toMatch(/vt-gauge-place">\s*\{?\s*(Platz|\d)/);
  });
  it("Balken: fünf Kriterien mit Maxima 20/30/20/15/15, Summe je Produkt stimmt", () => {
    for (const p of PRODUKTE) {
      const k = p.kriterien;
      const v = [k[0].punkte, k[1].punkte, k[2].punkte, k[3].punkte, k[4].punkte + k[5].punkte];
      expect(v.reduce((a, b) => a + b, 0), p.kurz).toBe(p.summe);
    }
    for (const t of ["Auswahl der Wirkstoffe", "Dosierung", "Werbeaussagen", "Trägerqualität", "Transparenz"]) expect(page).toContain(`label: "${t}"`);
  });
});
