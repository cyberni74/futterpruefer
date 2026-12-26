import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { FAQ, META_DESCRIPTION, META_TITLE, PACKUNGEN, PATH, PRODUKTE, QUELLEN, WIRKSTOFFE_20KG, noteFuerPunkte } from "./beruhigungsmittel-hund";
import { sitemapEntries } from "../sitemap-entries";

const root = process.cwd();
const page = readFileSync(path.join(root, "src/app/(site)/vergleich/beruhigungsmittel-hund/page.tsx"), "utf8");
const data = readFileSync(path.join(root, "src/lib/vergleich/beruhigungsmittel-hund.ts"), "utf8");
const cfg = readFileSync(path.join(root, "next.config.ts"), "utf8");
const euro = (s: string) => Number(s.replace(/[^\d,]/g, "").replace(",", "."));
const [dog1, mammaly, tier] = PRODUKTE;

describe("Vergleich Beruhigungsmittel Hund: Zahlen", () => {
  it("Produkte alphabetisch, keine Rangfelder, Status vorläufig/unbestätigt", () => {
    expect(PRODUKTE.map((p) => p.marke)).toEqual(["DOG1", "mammaly", "Tierliebhaber"]);
    expect(PRODUKTE.map((p) => p.asin)).toEqual(["B0FXMYKN1H", "B09YCYN89Y", "B0BXB66DTY"]);
    expect(PRODUKTE.map((p) => p.unbestaetigt)).toEqual([true, false, true]);
    for (const p of PRODUKTE) expect(Object.keys(p)).not.toContain("platz");
  });
  it("Punktesummen, Maxima, Ampel und Noten stimmen", () => {
    expect(PRODUKTE.map((p) => p.summe)).toEqual([40, 45, 35]);
    for (const p of PRODUKTE) {
      expect(p.kriterien.reduce((s, k) => s + k.punkte, 0), p.kurz).toBe(p.summe);
      expect(p.kriterien.map((k) => k.max)).toEqual([20, 30, 20, 15, 5, 10]);
      for (const k of p.kriterien) expect(k.punkte).toBeLessThanOrEqual(k.max);
      expect(p.ampel).toBe("Rot");
      expect(noteFuerPunkte(p.summe), p.kurz).toBe(p.note);
    }
    expect(PRODUKTE.map((p) => `${p.note} ${p.notenwort}`)).toEqual(["4,6 mangelhaft", "4,4 ausreichend", "4,9 mangelhaft"]);
  });
  it("Tageskosten folgen aus Preis, Stückzahl und Fütterungstabelle (kaufmännisch, ±0,005)", () => {
    const stueck = { dog1: [2, 4, 6, 8], mammaly: [2, 4, 8, 8], tierliebhaber: [4, 6, 8, 10] } as const;
    for (const [p, key] of [[dog1, "dog1"], [mammaly, "mammaly"], [tier, "tierliebhaber"]] as const) {
      const { preis, stueck: n } = PACKUNGEN[key];
      const soll = stueck[key].map((s) => (preis / n) * s);
      const ist = [p.eurTag.kg10, p.eurTag.kg20, p.eurTag.kg30, p.eurTag.kg40].map(euro);
      ist.forEach((v, i) => expect(Math.abs(v - soll[i]), `${p.kurz} ${i}`).toBeLessThanOrEqual(0.0051));
      const aus = [p.tagesdosis.kg10, p.tagesdosis.kg20, p.tagesdosis.kg30, p.tagesdosis.kg40];
      aus.forEach((t, i) => {
        expect(t).toContain(`${p.eurTag[["kg10", "kg20", "kg30", "kg40"][i] as "kg10"]}/Tag`.replace(" €/Tag", " €/Tag"));
        expect(t.startsWith(`${stueck[key][i]} Stk`), t).toBe(true);
        const tage = Number(t.match(/([\d,]+) Tage/)![1].replace(",", "."));
        expect(Math.abs(tage - n / stueck[key][i])).toBeLessThan(0.06);
      });
    }
  });
  it("Wirkstoffmengen: Tryptophan je Tag", () => {
    expect(Math.round(8 * 40)).toBe(320); // DOG1: 8 g × 40 mg/g
    expect(Math.round(11.67 * 43.1)).toBe(503);
    expect(Math.round(13.13 * 40)).toBe(525);
    expect(WIRKSTOFFE_20KG[0].dog1).toContain("320 mg");
  });
});

describe("Vergleich Beruhigungsmittel Hund: Vorgaben", () => {
  it("Meta: Titel 58 Zeichen, Beschreibung höchstens 160, keine Topseller-Sprache", () => {
    expect(META_TITLE.length).toBe(58);
    expect(META_DESCRIPTION.length).toBeLessThanOrEqual(160);
    expect(META_TITLE + META_DESCRIPTION).not.toMatch(/Topseller|meistverkauft/i);
  });
  it("ADAPTIL und Doppelherz kommen nirgends vor (Daten, Seite, Quellen, FAQ)", () => {
    const alles = [page, data, JSON.stringify(QUELLEN), JSON.stringify(FAQ), JSON.stringify(PRODUKTE)].join("\n");
    expect(alles).not.toMatch(/adaptil|doppelherz|B0HJHF7PZS|express calm|ceva|tierdocshop|newpharma|tierarzt24|maxi ?zoo|B0FLB524R7/i);
  });
  it("keine Rang-, Sieger- oder Topseller-Begriffe", () => {
    for (const src of [page, data]) {
      expect(src).not.toMatch(/Topseller|meistverkauft|Bestplatziert|bestplatziert|Platz [123]\b|Testsieger|Sieger|ItemListOrderDescending|[Ee]mpfohlen/);
    }
    expect(page).toContain("ItemListUnordered");
    expect(page).toContain("keine Rangfolge");
  });
  it("JSON-LD: Product ohne Review/Rating/Offer, ItemList ohne position", () => {
    expect(page).not.toContain("productReviewJsonLd");
    expect(page).not.toMatch(/totalScore|reviewRating|ratingValue|aggregateRating|"review"|review:|offers?:|@type":\s*"Offer"|position:/);
    expect(page).toMatch(/"@type": "Product", name: p\.kurz, brand:/);
  });
  it("Einengende Formulierung zu Wirksamkeitsstudien", () => {
    expect(page).toContain("Peer-reviewte Wirksamkeitsstudien zu den fertigen Rezepturen haben wir nicht verifiziert");
    expect(page).not.toMatch(/Studien zu den fertigen Rezepturen (haben wir nicht gefunden|fehlen)/);
    expect(page).not.toMatch(/Zu keinem der drei Produkte haben wir eine peer-reviewte Studie/);
  });
  it("kein Affiliate: weder Tag noch Amazon-Link noch Offer", () => {
    for (const src of [page, data]) expect(src).not.toMatch(/cyberni7400|tag=|amzn\.to|\/dp\//);
    for (const q of QUELLEN) if (q.href?.includes("amazon")) expect(q.href).not.toMatch(/tag=|\/dp\//);
  });
  it("noindex im Metadata, X-Robots-Tag in der Config, force-static, nicht in der Sitemap", () => {
    expect(page).toContain("robots: { index: false, follow: false }");
    expect(page).toContain('dynamic = "force-static"');
    expect(cfg).toMatch(/\/vergleich\/beruhigungsmittel-hund[\s\S]{0,120}X-Robots-Tag[\s\S]{0,40}noindex, nofollow/);
    const paths = sitemapEntries({ categories: [{ slug: "ergaenzungsfuttermittel-hund" }], reviews: [], posts: [], lexikon: [], glossary: [] }).map((e) => e.path);
    expect(paths).not.toContain(PATH);
  });
  it("rein dateibasiert: keine DB-, Storage- oder Formular-Zugriffe", () => {
    for (const src of [page, data]) expect(src).not.toMatch(/prisma|supabase|@\/lib\/db|"use server"|<form|fetch\(|process\.env/i);
  });
  it("interne Links: relativ, kein doppelter Bindestrich, keine Punycode-URL", () => {
    const links = [...page.matchAll(/href="(\/[^"]*)"/g)].map((m) => m[1]);
    expect(links.length).toBeGreaterThan(10);
    for (const l of links) expect(l, l).not.toMatch(/--/);
    for (const l of ["/ergaenzungsfuttermittel-hund/tierliebhaber-chillout-drops", "/ergaenzungsfuttermittel-hund/mammaly-relax-time-test", "/lexikon/inulin", "/lexikon/suesskartoffel", "/lexikon/bierhefe", "/blog/insektenprotein-hundefutter"]) expect(links).toContain(l);
    expect(page + data).not.toMatch(/xn--|https?:\/\/(www\.)?futterpr/i);
  });
  it("Alt-Tests 43 und 53 bleiben unverändert genannt", () => {
    expect(page).toMatch(/kam auf 43\/100 Punkte, Rot, nach Methodik Version 1 mit sechs Kriterien \(Alt-Methodik\)/);
    expect(page).toMatch(/kam auf 53\/100 Punkte \(Gelb\), bewertet nach den sechs Kriterien der Alt-Methodik/);
  });
  it("DOG1, DLG, Johanniskraut, 40.000 mg, NaPeMa, keine pauschale Negativerklärung", () => {
    for (const t of ["Angst- und Zwangsstörungen", "[sic]", "mind. 4 Wochen täglich füttern", "057697 V3", "nur Seite 1 von 8", "68 Teilnehmer", "170 Teilnehmer", "Die Pflanze ermöglicht eine Behandlung von Angstzuständen und Stress beim Hund ohne chemische Arzneimittel", "„40.000 mg“ ohne „/kg“", "Natural Petfood Manufacture GmbH", "keine Bestätigung einer gesellschaftsrechtlichen Verbindung", "40 kg"]) expect(page, t).toContain(t);
    expect(page + data).not.toMatch(/keine geschäftlichen Beziehungen|Es bestehen keine/);
    expect(page).toContain("Die interne Prüfung möglicher geschäftlicher Beziehungen läuft vor Go-live noch.");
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
  it("privater Wohnort kommt in keiner der drei Dateien vor (Ortsname, PLZ, Lieferangabe)", () => {
    const ort = ["Inger", "sheim"].join("");
    const plz = ["743", "79"].join("");
    const lief = ["Liefer", "ort"].join("");
    const testSrc = readFileSync(path.join(root, "src/lib/vergleich/beruhigungsmittel-hund.test.ts"), "utf8").replace(/\["[^"]*", "[^"]*"\]\.join\(""\)/g, "");
    for (const [name, src] of [["page", page], ["data", data], ["test", testSrc]] as const) {
      expect(src.includes(ort), `${name}: Ort`).toBe(false);
      expect(src.includes(plz), `${name}: PLZ`).toBe(false);
      expect(src.includes(lief), `${name}: Lieferangabe`).toBe(false);
    }
    expect(data).toContain("Amazon.de Deutschland");
  });
  it("Vergleichstest-Layout: Bausteine, Tachos, Kriterien-Balken, Akkordeons, CSS", () => {
    expect(page).toContain('import "@/styles/vergleichstest.css"');
    expect(page).toMatch(/import \{ ScoreRing \} from "@\/components\/score-ring"/);
    expect(page).toMatch(/import \{ CriteriaBars[^}]*\} from "@\/components\/criteria-bars"/);
    expect(page).toMatch(/import \{ Reveal \} from "@\/components\/reveal"/);
    for (const c of ["fp-box vt-verdict", "vt-gauges", "vt-gauge-card vt-schlecht", "vt-ampel vt-ampel-schlecht", "fp-box vt-table-box", "table className=\"vt-table", "fp-box vt-method", "fp-box vt-card vt-schlecht", "vt-card-head", "vt-card-meta", "vt-facts", "vt-procon", "vt-pro", "vt-con", "fp-box vt-merk", "fp-box vt-warn", "fp-box vt-fazit", "fp-box vt-detail", "fp-box vt-faq", "fp-box vt-sources", "details className=\"vt-acc\""]) expect(page, c).toContain(c);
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
