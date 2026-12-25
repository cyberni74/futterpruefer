import { describe, expect, it } from "vitest";
import { alleinHundCopy, alleinKatzeCopy, blogCopy, categoryCopy, ergHundCopy, ergKatzeCopy, testsCopy, type HubCopy, type HubCounts } from "./hub-copy";
import { SITE } from "./site";

const C: HubCounts = { alleinHund: 51, alleinKatze: 25, ergHund: 84, ergKatze: 10, tests: 170, posts: 93 };
const all = (): [string, HubCopy][] => [["hund", alleinHundCopy(51)], ["katze", alleinKatzeCopy(25)], ["ergkatze", ergKatzeCopy(10)], ["tests", testsCopy(C)], ["blog", blogCopy(93)]];
const text = (c: HubCopy) => c.intro.flat().map((s) => (typeof s === "string" ? s : s.text)).join("");

describe("Hub-Texte Paket 8.2", () => {
  it("Titel mit Markensuffix höchstens 60 Zeichen, Meta höchstens 160", () => {
    for (const [k, c] of all()) {
      expect(c.title.length + ` | ${SITE.name}`.length, k).toBeLessThanOrEqual(60);
      expect(c.description.length, k).toBeLessThanOrEqual(160);
      expect(c.title).not.toContain(SITE.name);
    }
    expect(ergHundCopy(84).description.length).toBeLessThanOrEqual(160);
  });
  it("freigegebene Wortlaute mit dynamischer Zahl", () => {
    expect(alleinHundCopy(51).title).toBe("Hundefutter Test 2026: 51 Hundefutter im Test");
    expect(alleinHundCopy(52).h1).toBe("Hundefutter im Test: 52 Alleinfutter für Hunde");
    expect(alleinKatzeCopy(25).description).toContain("Katzenfutter Test 2026: 25 Alleinfutter für Katzen, nass und trocken");
    expect(ergKatzeCopy(10).h1).toBe("Nahrungsergänzung für Katzen im Test: 10 Ergänzungsfuttermittel");
    expect(ergHundCopy(84).description).toBe("Nahrungsergänzung Hund Test 2026: 84 Ergänzungsfuttermittel für Gelenke, Lachsöl, Kotfressen, Verdauung und Zähne nach Punkten, Dosis und Ampel.");
    expect(ergHundCopy(84).overviewExtra).toContain("Derzeit stehen hier 84 Tests");
    expect(testsCopy(C).title).toBe("Futtertests Hund & Katze: alle 170 Ergebnisse");
    expect(text(testsCopy(C))).toContain("170 Futtertests für Hund und Katze");
    expect(text(testsCopy(C))).toMatch(/51 Hundefutter und 25 Katzenfutter als Alleinfutter, dazu 84 Ergänzungsfuttermittel für Hunde und 10 für Katzen/);
    expect(blogCopy(93).description).toContain("93 Beiträge");
    expect(text(blogCopy(93)).startsWith("93 Ratgeber")).toBe(true);
  });
  it("Zahlen ändern sich mit der Quelle, nichts ist fest verdrahtet", () => {
    const joined = JSON.stringify([alleinHundCopy(7), alleinKatzeCopy(8), ergKatzeCopy(9), ergHundCopy(6), testsCopy({ ...C, tests: 5, alleinHund: 1, alleinKatze: 2, ergHund: 3, ergKatze: 4 }), blogCopy(3)]);
    for (const n of ["51", "25", "84", "170", "93"]) expect(joined.includes(n), n).toBe(false);
  });
  it("Pflichtlinks vorhanden, nur interne Pfade, Sie-Ansprache", () => {
    const hrefs = (c: HubCopy) => c.intro.flat().flatMap((s) => (typeof s === "string" ? [] : [s.href]));
    expect(hrefs(alleinHundCopy(1))).toEqual(["/blog/alleinfuttermittel-ergaenzungsfuttermittel", "/blog/nassfutter-test-rind-hund-oktober-2026", "/blog/trockenmasse-berechnen-nass-trockenfutter", "/methodik"]);
    expect(hrefs(alleinKatzeCopy(1))).toEqual(["/blog/katzenfutter-richtig-auswaehlen", "/blog/monoprotein-katzenfutter-test-2026", "/blog/nassfutter-oder-trockenfutter-katze"]);
    expect(hrefs(ergKatzeCopy(1))).toEqual(["/blog/katzen-nahrungsergaenzung", "/blog/ergaenzungsfutter-katze"]);
    expect(hrefs(testsCopy(C))).toEqual(["/alleinfuttermittel-hund", "/alleinfuttermittel-katze", "/ergaenzungsfuttermittel-hund", "/ergaenzungsfuttermittel-katze", "/blog/futterdeklaration-richtig-lesen", "/methodik"]);
    expect(hrefs(blogCopy(1))).toEqual(["/blog/rohasche-im-futter", "/blog/lachsoel-hund-vergleich", "/blog/futterdeklaration-richtig-lesen", "/blog/zusatzstoffe-hundefutter", "/tests"]);
    for (const [, c] of all()) { expect(text(c)).not.toMatch(/\b(du|dein|deine|dir)\b/i); for (const s of c.intro.flat()) if (typeof s !== "string") expect(s.href.startsWith("/")).toBe(true); }
  });
  it("categoryCopy: nur drei Hubs, Ergänzungsfutter Hund hat eigene Komponente", () => {
    expect(categoryCopy("alleinfuttermittel-hund", C)?.h1).toContain("51");
    expect(categoryCopy("alleinfuttermittel-katze", C)?.h1).toContain("25");
    expect(categoryCopy("ergaenzungsfuttermittel-katze", C)?.h1).toContain("10");
    expect(categoryCopy("ergaenzungsfuttermittel-hund", C)).toBeNull();
    expect(categoryCopy("unbekannt", C)).toBeNull();
  });
});
