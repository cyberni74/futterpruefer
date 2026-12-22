// @vitest-environment node
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { galerieAltTexte } from "./galerie-alt";
import { aehnlicheSlugs } from "./related-slugs";
import { themedNeighborIds } from "./related-themed";
import { inlineAmazon, bucketBildMasse } from "./bild-masse";
import { sanitize } from "./sanitize";
import { parseLayoutData } from "@/components/testvorlage-v2/schema";

const wurzel = resolve(__dirname, "../..");
const lies = (p: string) => readFileSync(resolve(wurzel, p), "utf8");

describe("Galerie-Alt-Texte", () => {
  it("Standard ist beschreibend, nicht „weiteres Bild“", () => {
    const t = galerieAltTexte(null, "Beispiel Snack", 4);
    expect(t).toEqual(["Detailansicht 1 von Beispiel Snack", "Detailansicht 2 von Beispiel Snack", "Detailansicht 3 von Beispiel Snack", "Detailansicht 4 von Beispiel Snack"]);
    expect(t.join(" ")).not.toMatch(/weiteres Bild/);
  });
  it("Texte aus der Datenbank (galerieAlt) haben Vorrang, leere Einträge fallen auf den Standard zurück", () => {
    const t = galerieAltTexte({ galerieAlt: ["Packung von vorn", "", "  Rückseite mit Zutaten  "] }, "X", 3);
    expect(t).toEqual(["Packung von vorn", "Detailansicht 2 von X", "Rückseite mit Zutaten"]);
  });
  it("Bild 4: Beschreibung der Dosierungsgrafik, falls vorhanden; ein eigener Alt-Text geht vor", () => {
    expect(galerieAltTexte({ dosierungsgrafikBeschreibung: "Dosierungsgrafik: Tagesmenge nach Körpergewicht" }, "X", 4)[3]).toBe("Dosierungsgrafik: Tagesmenge nach Körpergewicht");
    expect(galerieAltTexte({ dosierungsgrafikBeschreibung: "D", galerieAlt: ["", "", "", "Eigener Text"] }, "X", 4)[3]).toBe("Eigener Text");
    expect(galerieAltTexte({}, "X", 4)[3]).toBe("Detailansicht 4 von X");
    expect(galerieAltTexte({ dosierungsgrafikBeschreibung: "D" }, "X", 3)).not.toContain("D");
  });
  it("V2-Schema behält galerieAlt und dosierungsgrafikBeschreibung", () => {
    const p = parseLayoutData({ galerieAlt: ["a", "b"], dosierungsgrafikBeschreibung: "Dosierung" });
    expect(p.ok && p.data.galerieAlt).toEqual(["a", "b"]);
    expect(p.ok && p.data.dosierungsgrafikBeschreibung).toBe("Dosierung");
  });
  it("beide Testseiten nutzen die Texte und nicht mehr „weiteres Bild“", () => {
    for (const f of ["src/app/(site)/[kategorie]/[slug]/page.tsx", "src/app/(site)/[kategorie]/v2-article.tsx"]) {
      const s = lies(f);
      expect(s).toContain("galerieAltTexte(");
      expect(s).not.toContain("weiteres Bild");
    }
  });
});

describe("Ähnliche Tests", () => {
  it("lazy statt eager auf beiden Testseiten", () => {
    for (const f of ["src/app/(site)/[kategorie]/[slug]/page.tsx", "src/app/(site)/[kategorie]/v2-article.tsx"]) {
      expect(lies(f)).not.toMatch(/<ReviewCard review=\{x\} eager/);
      expect(lies(f)).toMatch(/<ReviewCard review=\{x\} \/>/);
    }
  });
  it("von Hand gewählte Slugs aus layoutData, nur gültige", () => {
    expect(aehnlicheSlugs({ aehnlicheTests: ["ivvi-probiotic-hund-test", "hundpur-magen-darm-snack-hund-test"] })).toEqual(["ivvi-probiotic-hund-test", "hundpur-magen-darm-snack-hund-test"]);
    expect(aehnlicheSlugs({ aehnlicheTests: ["Ungültig!", 5, "../x", "ok-1"] })).toEqual(["ok-1"]);
    expect(aehnlicheSlugs(null)).toEqual([]);
    expect(aehnlicheSlugs({ aehnlicheTests: "x" })).toEqual([]);
  });
  it("thematisch: gemeinsame Stichwörter schlagen die Punktzahl, ohne Überschneidung kein Treffer", () => {
    const self = { title: "Probiotika Pellets Hund im Test", keyword: "Probiotika Hund", keywords: ["Probiotika", "Darm"] };
    const cands = [
      { id: "a", title: "Gelenke Kapseln im Test", keyword: "Gelenke", keywords: ["Gelenke"] },
      { id: "b", title: "Verdauung Probiotika im Test", keyword: "Verdauung", keywords: ["probiotika", "Darm"] },
      { id: "c", title: "Magen Darm Snack", keyword: "Verdauung", keywords: ["darm"] },
    ];
    expect(themedNeighborIds(self, cands, 2)).toEqual(["b", "c"]);
    expect(themedNeighborIds(self, [cands[0]], 2)).toEqual([]);
    expect(themedNeighborIds({ title: "Xyz", keyword: "", keywords: [] }, cands, 3)).toEqual([]);
  });
});

describe("Inline-Bilder: Größen und Amazon", () => {
  it("Amazon: höchstens 800 px, srcset 500/800, Maße aus dem gemessenen Seitenverhältnis", () => {
    const a = inlineAmazon("https://m.media-amazon.com/images/I/41A25i5CocL._AC_SL1500_.jpg");
    expect(a?.src).toContain("SL800_");
    expect(a?.srcSet).toBe(`${a?.src.replace("SL800_", "SL500_")} 500w, ${a?.src} 800w`);
    expect(a?.width).toBeGreaterThan(0);
    expect(Math.max(a?.width ?? 0, a?.height ?? 0)).toBe(800);
    const klein = inlineAmazon("https://m.media-amazon.com/images/I/41A25i5CocL._AC_SL300_.jpg");
    expect(klein?.src).toContain("SL300_");
    expect(klein?.srcSet.split(", ")).toHaveLength(1);
    expect(inlineAmazon("https://example.com/a.jpg")).toBeNull();
  });
  it("sanitize setzt width/height und passende Amazon-Größe, ohne eigene srcset zu übernehmen", () => {
    const out = sanitize('<p><img src="https://m.media-amazon.com/images/I/41A25i5CocL._AC_SL1500_.jpg" alt="Produkt" srcset="https://evil.example/x.jpg 1x"></p>');
    expect(out).toContain("SL800_");
    expect(out).toMatch(/width="\d+"/);
    expect(out).toMatch(/height="\d+"/);
    expect(out).toContain('loading="lazy"');
    expect(out).not.toContain("evil.example");
    expect(out).not.toContain("SL1500_");
  });
  it("Bucket-Bilder bekommen Maße aus der Messliste, vorhandene Angaben bleiben", () => {
    const name = "alleinfuttermittel-ergaenzungsfuttermittel-gestapelte-hundekekse.webp";
    const m = bucketBildMasse(`https://cotopvhmsqztjtdsdnoc.supabase.co/storage/v1/object/public/bilder/${name}`);
    expect(m?.width).toBeGreaterThan(0);
    const out = sanitize(`<img src="https://cotopvhmsqztjtdsdnoc.supabase.co/storage/v1/object/public/bilder/${name}" alt="x">`);
    expect(out).toContain(`width="${m?.width}"`);
    expect(out).toContain(`height="${m?.height}"`);
    expect(sanitize(`<img src="https://cotopvhmsqztjtdsdnoc.supabase.co/storage/v1/object/public/bilder/${name}" alt="x" width="10" height="20">`)).toContain('width="10"');
  });
});

describe("Changelog /methodik/ergaenzungsfutter", () => {
  it("Eintrag 21.12.2026: Umstellung der Noten auf deutsche Schulnoten (1,0 bis 6,0)", () => {
    const s = lies("src/app/(site)/methodik/ergaenzungsfutter/page.tsx");
    expect(s).toContain("<strong>21.12.2026:</strong> Umstellung der Noten auf deutsche Schulnoten (1,0 bis 6,0).");
    expect(s.indexOf("21.12.2026")).toBeLessThan(s.indexOf("<strong>05.11.2026:</strong>"));
  });
});
