// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { CostCalculator } from "./CostCalculator";
import { TestvorlageV2 } from "./TestvorlageV2";
import { AFFILIATE_HINWEIS, affiliateHinweisText } from "./Sources";
import { beispielDaten } from "./fixtures";
import { faqItems, parseLayoutData, type LayoutData } from "./schema";
import { faqPageJsonLd } from "@/lib/faq-schema";
import { productReviewJsonLd, productSnippetIssues } from "@/lib/review-schema";

const ok = (n: 5 | 6) => {
  const { data, totalScore } = beispielDaten(n);
  const p = parseLayoutData(data);
  if (!p.ok) throw new Error(p.error);
  return { data: p.data, totalScore };
};
const html = (data: LayoutData, total: number) => renderToStaticMarkup(<TestvorlageV2 data={data} totalScore={total} ampelLabel="Empfehlenswert" />);

describe("TestvorlageV2: Server-Rendering", () => {
  it.each([5, 6] as const)("%s Kriterien: je eine Karte mit eigenem Maximum, kein H1, ein Haupttacho", (n) => {
    const { data, totalScore } = ok(n);
    const h = html(data, totalScore);
    expect((h.match(/class="metric"/g) ?? []).length).toBe(n);
    expect(h).not.toContain("<h1");
    expect((h.match(/gauge--large/g) ?? []).length).toBe(1);
    expect(h).toContain(`aria-label="${totalScore} von 100 Punkten"`);
    for (const k of data.kriterien!) expect(h).toContain(`aria-label="${k.punkte} von ${k.max} Punkten"`);
    expect(h).not.toContain("stroke-dasharray");
  });
  it("Hauptinhalt serverseitig: Akkordeons, Tabellen, FAQ, Quellen, Navigation", () => {
    const { data, totalScore } = ok(5);
    const h = html(data, totalScore);
    expect(h).toContain('<details class="ingredient">');
    expect(h).toContain('<details class="faq">');
    expect(h).toContain('class="data"');
    expect(h).toContain('aria-label="Inhaltsverzeichnis"');
    expect(h).toContain('href="#urteil"');
    expect(h).toContain("BELEGT");
    expect(h).toContain("NICHT VERIFIZIERT");
    expect(h).toContain('role="meter"');
  });
  it("Nummerierung der Kapitel und stabile IDs", () => {
    const { data, totalScore } = ok(5);
    const h = html(data, totalScore);
    expect(h).toContain("01 / URTEIL");
    expect(h).toContain("02 / KAPITEL");
    expect(h).toContain('id="erstes-kapitel"');
    expect(h).toContain('href="#erstes-kapitel"');
  });
  it("fehlende Blöcke werden nicht gerendert", () => {
    const h = html({ hero: { untertitel: "x" } }, 50);
    expect(h).not.toContain("Häufige Fragen");
    expect(h).not.toContain('class="metrics"');
    expect(h).not.toContain("Quellen");
  });
  it("Skript, style und Ereignis-Attribute in Rich-Text werden entfernt", () => {
    const h = html({ kapitel: [{ titel: "T", html: '<p onclick="x()" style="color:red">Text</p><script>alert(1)</script><img src="javascript:alert(1)">' }], fazit: { html: "<p>ok</p><script>x</script>" } }, 50);
    expect(h).not.toContain("<script");
    expect(h).not.toContain("onclick");
    expect(h).not.toContain("style=\"color");
    expect(h).toContain("Text");
  });
  it("Kauflink nur mit ASIN: tag, sponsored, target und Affiliate-Hinweis, oben direkt nach dem Fazit und unten bei den Quellen", () => {
    const { data, totalScore } = ok(5);
    const mit = html(data, totalScore);
    expect(mit).toContain("https://www.amazon.de/dp/B000000000?tag=cyberni7400-21");
    expect(mit).toContain('rel="sponsored nofollow noopener"');
    expect(mit).toContain('target="_blank"');
    expect(mit.match(/Jetzt bei Amazon entdecken\*/g)).toHaveLength(2);
    expect(mit.match(/\*Affiliate-Link: Wir erhalten bei einem Kauf eine Provision, der Preis ändert sich für Sie nicht\. Die Provision hat keinen Einfluss auf unsere Bewertung\./g)).toHaveLength(2);
    expect(mit.match(/class="kauf kauf-top"/g)).toHaveLength(1);
    expect(mit.match(/class="kauf"/g)).toHaveLength(1);
    const fazitStart = mit.indexOf('<section class="section final" id="fazit"');
    const fazitEnde = mit.indexOf("</section>", fazitStart) + "</section>".length;
    const oben = mit.indexOf('class="kauf kauf-top"');
    const faq = mit.indexOf('id="haeufige-fragen"');
    expect(fazitStart).toBeGreaterThan(0);
    expect(mit.slice(fazitEnde, oben)).toBe("<div ");
    expect(oben).toBeLessThan(faq);
    expect(mit.slice(0, mit.indexOf('class="stripe"'))).not.toContain("Jetzt bei Amazon entdecken*");
    const quellen = mit.indexOf('<section class="section" id="quellen"');
    const unten = mit.indexOf('class="kauf"', quellen);
    expect(unten).toBeGreaterThan(quellen);
    expect(mit.indexOf("</section>", unten)).toBeGreaterThan(unten);
    const ohne = html({ ...data, asin: undefined }, totalScore);
    expect(ohne).not.toContain("amazon.de");
    expect(ohne).not.toContain("Affiliate-Link");
    expect(ohne).not.toContain("Jetzt bei Amazon entdecken*");
    const nurUrl = html({ ...data, asin: undefined, kaufUrl: "https://www.amazon.de/dp/B000000000?tag=cyberni7400-21" }, totalScore);
    expect(nurUrl.match(/Jetzt bei Amazon entdecken\*/g)).toHaveLength(1);
    expect(nurUrl).not.toContain("kauf-top");
    const nurUrlQuellen = nurUrl.indexOf('<section class="section" id="quellen"');
    expect(nurUrl.indexOf('class="kauf"', nurUrlQuellen)).toBeGreaterThan(nurUrlQuellen);
  });
  it("ohne Fazit steht der obere Amazon-Button nach der Gesamtwertung", () => {
    const { data, totalScore } = ok(5);
    const h = html({ ...data, fazit: undefined }, totalScore);
    expect(h).not.toContain('id="fazit"');
    const bisStripe = h.slice(0, h.indexOf('class="stripe"'));
    expect(bisStripe).toContain('class="kauf kauf-top"');
    expect(bisStripe.indexOf('class="hero"')).toBeLessThan(bisStripe.indexOf('class="kauf kauf-top"'));
    expect(h.match(/Jetzt bei Amazon entdecken\*/g)).toHaveLength(2);
    const quellen = h.indexOf('<section class="section" id="quellen"');
    expect(h.indexOf('class="kauf"', quellen)).toBeGreaterThan(quellen);
    const leer = html({ ...data, fazit: { html: "   " } }, totalScore);
    expect(leer).not.toContain('id="fazit"');
    expect(leer.slice(0, leer.indexOf('class="stripe"'))).toContain('class="kauf kauf-top"');
  });
  it("Kaufkasten im Fazit bleibt im Abschnitt, der Vorlagen-Button folgt direkt danach", () => {
    const { data, totalScore } = ok(5);
    const kasten = '<div class="fp-box fp-cta cta-amazon cta-box"><p><strong>Aus unseren Tests</strong></p><p><a class="cta-amazon-btn" href="https://www.amazon.de/dp/B001J4G1LI?tag=cyberni7400-21">Aktuellen Preis bei Amazon ansehen*</a></p></div>';
    const h = html({ ...data, fazit: { html: `<p>Beispieltext für das Fazit.</p>${kasten}<div class="final-foot"><strong>Futterprüfer-Urteil:</strong> Beispiel.</div>` } }, totalScore);
    const fazitStart = h.indexOf('<section class="section final" id="fazit"');
    const fazitEnde = h.indexOf("</section>", fazitStart) + "</section>".length;
    const abschnitt = h.slice(fazitStart, fazitEnde);
    expect(abschnitt).toContain("Beispieltext für das Fazit.");
    expect(abschnitt).toContain("cta-amazon cta-box");
    expect(abschnitt).toContain("cta-amazon-btn");
    expect(abschnitt).toContain("Futterprüfer-Urteil:");
    expect(abschnitt).not.toContain('class="kauf kauf-top"');
    expect(abschnitt).not.toContain("Jetzt bei Amazon entdecken*");
    expect(h.slice(fazitEnde, h.indexOf('class="kauf kauf-top"'))).toBe("<div ");
    expect(h.match(/Jetzt bei Amazon entdecken\*/g)).toHaveLength(2);
    expect(h.match(/Aktuellen Preis bei Amazon ansehen\*/g)).toHaveLength(1);
  });
  it("bei Ampel Rot steht der Preis-Hinweis an jedem Amazon-Button, ab Gelb der Entdecken-Text", () => {
    const { data } = ok(5);
    const rot = html(data, 50);
    expect(rot.match(/Aktuellen Preis bei Amazon ansehen\*/g)).toHaveLength(2);
    expect(rot).not.toContain("Jetzt bei Amazon entdecken*");
    expect(rot).not.toContain("tag=cyberni7400-21");
    expect(rot).toContain("https://www.amazon.de/dp/B000000000");
    expect(rot.match(/Unsere Bewertung für dieses Produkt ist Rot; der Link ist keine Kaufempfehlung\./g)).toHaveLength(2);
    const gelb = html(data, 51);
    const gruen = html(data, 68);
    expect(html(data, 67)).toContain("Jetzt bei Amazon entdecken*");
    for (const h of [gelb, gruen]) {
      expect(h.match(/Jetzt bei Amazon entdecken\*/g)).toHaveLength(2);
      expect(h).not.toContain("Aktuellen Preis bei Amazon ansehen*");
      expect(h).not.toContain("keine Kaufempfehlung");
    }
    expect(html({ ...data, asin: undefined }, 40)).not.toContain("keine Kaufempfehlung");
  });
  it("V12: neutraler Button unabhängig von der Ampel, ohne Rot-Satz bei Gelb, mit Zusatzsatz", () => {
    const { data } = ok(5);
    const neutral = renderToStaticMarkup(<TestvorlageV2 data={{ ...data, kaufNeutral: true, kaufHinweisZusatz: "Unsere Bewertung: Gelb. Der Link ist keine Kaufempfehlung." }} totalScore={51} ampelLabel="Test" />);
    expect(neutral).not.toContain("Jetzt bei Amazon entdecken*");
    expect(neutral).not.toContain("Unsere Bewertung für dieses Produkt ist Rot");
    expect(neutral.match(/Aktuellen Preis bei Amazon ansehen\*/g)).toHaveLength(2);
    expect(neutral.match(/Unsere Bewertung: Gelb\. Der Link ist keine Kaufempfehlung\./g)).toHaveLength(2);
    expect(neutral).toContain("*Affiliate-Link");
    const heil = renderToStaticMarkup(<TestvorlageV2 data={data} totalScore={60} ampelLabel="Test" kaufNeutral />);
    expect(heil.match(/Der Link ist keine Kaufempfehlung\./g)).toHaveLength(2);
    expect(heil).not.toContain("Jetzt bei Amazon entdecken*");
    const rotNeutral = renderToStaticMarkup(<TestvorlageV2 data={data} totalScore={40} ampelLabel="Test" kaufNeutral />);
    expect(rotNeutral).toContain("Link ist keine Kaufempfehlung.");
    expect(rotNeutral).toContain("Aktuellen Preis bei Amazon ansehen*");
  });
  it("affiliateHinweis ersetzt den Standardtext an kauf-top und kauf; leer bleibt AFFILIATE_HINWEIS", () => {
    const { data, totalScore } = ok(5);
    const eigen = "*Produktspezifischer Affiliate-Hinweis für diesen Test.";
    const count = (h: string, s: string) => h.split(s).length - 1;
    expect(affiliateHinweisText(undefined)).toBe(AFFILIATE_HINWEIS);
    expect(affiliateHinweisText("   ")).toBe(AFFILIATE_HINWEIS);
    expect(affiliateHinweisText(`  ${eigen}  `)).toBe(eigen);
    expect(count(html(data, totalScore), AFFILIATE_HINWEIS)).toBe(2);
    const mit = html({ ...data, affiliateHinweis: `  ${eigen}  ` }, totalScore);
    expect(count(mit, eigen)).toBe(2);
    expect(mit).not.toContain(AFFILIATE_HINWEIS);
    const oben = mit.indexOf('class="kauf kauf-top"');
    const quellen = mit.indexOf('<section class="section" id="quellen"');
    const unten = mit.indexOf('class="kauf"', quellen);
    expect(mit.slice(oben, mit.indexOf("</div>", oben))).toContain(eigen);
    expect(mit.slice(unten, mit.indexOf("</div>", unten))).toContain(eigen);
    for (const leer of ["", "   "]) {
      const h = html({ ...data, affiliateHinweis: leer }, totalScore);
      expect(count(h, AFFILIATE_HINWEIS)).toBe(2);
      expect(h).not.toContain(eigen);
    }
  });
  it("Version-1-Test: Rot erst unter 60 (V1-Schwellen), Gelb bei 59 nicht", () => {
    const { data } = ok(5);
    const v1 = renderToStaticMarkup(<TestvorlageV2 data={data} totalScore={59} ampelLabel="Test" methodikVersion="1" />);
    expect(v1).toContain("Unsere Bewertung für dieses Produkt ist Rot");
    const v1gelb = renderToStaticMarkup(<TestvorlageV2 data={data} totalScore={60} ampelLabel="Test" methodikVersion="1" />);
    expect(v1gelb).not.toContain("Unsere Bewertung für dieses Produkt ist Rot");
    const v2 = renderToStaticMarkup(<TestvorlageV2 data={data} totalScore={59} ampelLabel="Test" />);
    expect(v2).not.toContain("Unsere Bewertung für dieses Produkt ist Rot");
  });
  it("HTML-Tabellen im Kapitel behalten Spaltennamen für die Mobilkarten", () => {
    const h = html({
      kapitel: [{
        titel: "Werbeaussagen im Check",
        html: "<table><thead><tr><th>Aussage</th><th>Quelle</th><th>Einstufung</th><th>Begründung</th></tr></thead><tbody><tr><td>Beispielaussage</td><td>Beispielquelle</td><td>Beispiel</td><td>Beispielbegründung</td></tr></tbody></table>",
      }],
    }, 50);
    expect(h).toContain('data-label="Aussage"');
    expect(h).toContain('data-label="Quelle"');
    expect(h).toContain('data-label="Einstufung"');
    expect(h).toContain('data-label="Begründung"');
  });
  it("Produktbilder der V2-Seite sind nur mit ASIN Amazon-Links (über MedienFigure, kein fester Link im Code)", () => {
    const src = readFileSync(resolve(__dirname, "../../app/(site)/[kategorie]/v2-article.tsx"), "utf8");
    const medien = src.slice(src.indexOf("medien={"), src.indexOf("</TestvorlageV2>"));
    expect(medien).toContain("<MedienFigure");
    expect(medien).not.toMatch(/<a\b[^>]*amazon/i);
    expect(src).toContain("kaufLink({ asin: data.asin })");
    expect(src).toContain("isRotScore(r.totalScore, r.methodikVersion)");
    expect(src).toContain("const medienKaufUrl = isRotScore");
    expect((medien.match(/kaufUrl=\{medienKaufUrl\}/g) ?? []).length).toBe(2);
    expect((medien.match(/caption=\{medienCaption\(/g) ?? []).length).toBe(2);
  });
  it("externe Quellen: nofollow noopener noreferrer, DOI-Link", () => {
    const h = html(ok(5).data, 87);
    expect(h).toContain('rel="nofollow noopener noreferrer"');
    expect(h).toContain("https://doi.org/10.0000/beispiel");
  });
  it("Haupttacho zeigt die Gesamtwertung, die ef-Felder spielen keine Rolle", () => {
    const h = html(ok(5).data, 87);
    expect(h).toContain(">87<");
  });
});

describe("Hero nach Designsystem", () => {
  it("Branding, Kopf-Slot (H1, Badges) und Bewertungskarte stehen in der Hero-Fläche; genau eine H1", () => {
    const { data, totalScore } = ok(5);
    const h = renderToStaticMarkup(<TestvorlageV2 data={data} totalScore={totalScore} ampelLabel="Empfehlenswert" kopf={<><div className="hero-badges">Badge</div><h1>Titel</h1></>} />);
    const hero = h.slice(h.indexOf('class="hero"'), h.indexOf('class="stripe"'));
    expect(hero).toContain("Futterprüfer");
    expect(hero).toContain("<h1>Titel</h1>");
    expect(hero.indexOf("Futterprüfer")).toBeLessThan(hero.indexOf("<h1>"));
    expect(hero.indexOf("<h1>")).toBeLessThan(hero.indexOf("hero-lead"));
    expect(hero.indexOf("hero-lead")).toBeLessThan(hero.indexOf("score-card"));
    expect((h.match(/<h1/g) ?? []).length).toBe(1);
  });
  it("Rot-Label steht unter dem Haupttacho, ein Notenwort hat Vorrang", () => {
    const { data, totalScore } = ok(5);
    const rot = renderToStaticMarkup(<TestvorlageV2 data={data} totalScore={totalScore} ampelLabel="Rot – keine Empfehlung" />);
    const card = rot.slice(rot.indexOf('class="score-card"'), rot.indexOf('class="stripe"'));
    expect(card).toContain('class="grade">Rot – keine Empfehlung<');
    const eigen = renderToStaticMarkup(<TestvorlageV2 data={{ ...data, hero: { ...data.hero, notenwort: "Eigenes Wort" } }} totalScore={totalScore} ampelLabel="Rot – keine Empfehlung" />);
    expect(eigen).toContain('class="grade">Eigenes Wort<');
    expect(eigen).not.toContain("Rot – keine Empfehlung");
  });
  it("Kennzahlen: höchstens vier Karten, nichts wird erfunden", () => {
    expect(parseLayoutData({ kennzahlen: [1, 2, 3, 4, 5].map((n) => ({ wert: String(n), label: "L" })) }).ok).toBe(false);
    const h = html({ kennzahlen: [{ wert: "3", label: "A" }, { wert: "4", label: "B" }, { wert: "5", label: "C" }] }, 50);
    expect((h.match(/class="small-stat"/g) ?? []).length).toBe(3);
  });
  it("Inhaltsverzeichnis heißt „In diesem Test“", () => {
    expect(html(ok(5).data, 87)).toContain("In diesem Test");
  });
});

describe("FAQ und Schema", () => {
  it("sichtbare Fragen entsprechen 1:1 dem FAQPage-JSON-LD, genau ein Objekt", () => {
    const { data, totalScore } = ok(5);
    const ld = faqPageJsonLd(faqItems(data))!;
    expect(ld["@type"]).toBe("FAQPage");
    const h = html(data, totalScore);
    const sichtbar = [...h.matchAll(/<summary>([^<]*)<\/summary><p>([^<]*)<\/p>/g)].map((m) => [m[1], m[2]]).filter(([q]) => /\?$/.test(q));
    expect(sichtbar).toEqual(ld.mainEntity.map((q) => [q.name, q.acceptedAnswer.text]));
  });
  it("ohne FAQ kein Schema", () => {
    expect(faqPageJsonLd(faqItems({}))).toBeNull();
  });
  it("Product mit reviewRating (Skala 0 bis 100), ohne aggregateRating (eine redaktionelle Wertung)", () => {
    const j = productReviewJsonLd(
      { brand: "Marke", productName: "Produkt", categoryName: "Kat", totalScore: 87, verdict: "Urteil", publishedAt: null, updatedAt: new Date(), authorSlug: null, images: [], pros: ["a", "b"], cons: ["c", "d"] },
    ) as unknown as { review: { reviewRating: Record<string, unknown> } };
    expect(j.review.reviewRating).toMatchObject({ ratingValue: 87, bestRating: 100, worstRating: 0 });
    expect(JSON.stringify(j)).not.toContain("aggregateRating");
    expect(productSnippetIssues(j as never)).toEqual([]);
  });
  it("V2-Seite gibt kein aggregateRating aus (Googles Regel zu selbst ausgestellten Bewertungen)", () => {
    const src = readFileSync(resolve(__dirname, "../../app/(site)/[kategorie]/v2-article.tsx"), "utf8");
    expect(src).not.toMatch(/aggregateRating/);
  });
  it("klassische Seiten behalten kein aggregateRating", () => {
    const j = productReviewJsonLd({ brand: "M", productName: "P", categoryName: "K", totalScore: 70, verdict: "", publishedAt: null, updatedAt: new Date(), authorSlug: null, images: [], pros: [], cons: [] });
    expect(JSON.stringify(j)).not.toContain("aggregateRating");
  });
});

describe("CostCalculator (Client)", () => {
  let root: Root | null = null;
  let host: HTMLDivElement | null = null;
  beforeAll(() => { (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true; });
  afterEach(() => { act(() => root?.unmount()); host?.remove(); });
  const setze = (el: HTMLInputElement | HTMLSelectElement, wert: string) => {
    const proto = el instanceof HTMLSelectElement ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
    act(() => {
      Object.getOwnPropertyDescriptor(proto, "value")!.set!.call(el, wert);
      el.dispatchEvent(new Event(el instanceof HTMLSelectElement ? "change" : "input", { bubbles: true }));
    });
  };
  const text = (id: string) => host!.querySelector(`[data-testid="${id}"]`)!.textContent!.replace(/ /g, " ");

  it("rechnet und reagiert auf Preis, Körpergewicht und Zeitraum (Komma und Punkt)", () => {
    host = document.createElement("div");
    document.body.appendChild(host);
    root = createRoot(host);
    act(() => root!.render(<CostCalculator preis={30} inhalt={120} einheit="STUECK" dosisProKg={0.4} koerpergewicht={10} tage={30} />));
    expect(text("teilkosten")).toBe("30,00 €");
    expect(text("packungen")).toBe("1");
    expect(text("tagesdosis")).toBe("4 Stück");
    const [preis, kg] = [...host.querySelectorAll("input")] as HTMLInputElement[];
    setze(preis, "24,50");
    expect(text("kaufpreis")).toBe("24,50 €");
    setze(kg, "20");
    expect(text("packungen")).toBe("2");
    expect(text("kaufpreis")).toBe("49,00 €");
    setze(kg, "20.5");
    expect(text("tagesdosis")).toBe("8,2 Stück");
    setze(host.querySelector("select")!, "7");
    expect(text("packungen")).toBe("1");
    setze(preis, "");
    expect(text("teilkosten")).toBe("–");
  });
  it("Felder haben Beschriftungen (Tastatur und Screenreader)", () => {
    host = document.createElement("div");
    document.body.appendChild(host);
    root = createRoot(host);
    act(() => root!.render(<CostCalculator preis={30} inhalt={120} einheit="GRAMM" dosisProKg={1} koerpergewicht={10} tage={30} />));
    for (const el of host.querySelectorAll("input,select")) expect(host.querySelector(`label[for="${el.id}"]`)).not.toBeNull();
    expect(host.querySelector('[aria-live="polite"]')).not.toBeNull();
  });
});
