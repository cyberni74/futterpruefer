import { describe, expect, it } from "vitest";
import manifest from "@/data/bilder-varianten-manifest.json";
import { bestandSrcSet, responsiveImage } from "./image-variants";

type Entry = { w: number; h: number; v: { w: number; datei: string }[] };
const M = manifest as Record<string, Entry>;
const SUPA = "https://cotopvhmsqztjtdsdnoc.supabase.co/storage/v1/object/public/bilder/";
const BLOB = "https://xwpsp3svpsdhnsdw.public.blob.vercel-storage.com/bilder/";

describe("Lese-Manifest der Bestandsvarianten", () => {
  it("enthält nur belegte Varianten mit exakt 400/800 px, aufsteigend, ohne Duplikate", () => {
    const keys = Object.keys(M);
    expect(keys.length).toBeGreaterThan(250);
    for (const [name, e] of Object.entries(M)) {
      expect(name).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*\.webp$/);
      expect(name.endsWith("-400.webp") || name.endsWith("-800.webp")).toBe(false);
      expect(e.w).toBeGreaterThan(0);
      expect(e.h).toBeGreaterThan(0);
      expect(e.v.length).toBeGreaterThan(0);
      let prev = 0;
      for (const v of e.v) {
        expect([400, 800]).toContain(v.w);
        expect(v.w).toBeGreaterThan(prev);
        // Variante muss echt schmaler als die Basis sein (keine gleich breite Neukomprimierung)
        expect(v.w).toBeLessThan(e.w);
        expect(v.datei).toBe(name.replace(/\.webp$/, `-${v.w}.webp`));
        prev = v.w;
      }
    }
  });

  it("Startseitenbild: 400w, 800w und Basis mit echter gemessener Breite (nicht pauschal 1600w)", () => {
    const name = "goood-adult-freiland-lamm-test.webp";
    const e = M[name];
    const r = responsiveImage(SUPA + name);
    expect(r.src).toBe("/bilder/" + name);
    expect(r.srcSet).toBe(`/bilder/${name.replace(".webp", "-400.webp")} 400w, /bilder/${name.replace(".webp", "-800.webp")} 800w, /bilder/${name} ${e.w}w`);
    expect(r.srcSet).not.toContain("1600w");
  });

  it("funktioniert für Blob-URL und relativen /bilder/-Pfad gleich", () => {
    const name = "acana-adult-small-breed-verpackung.webp";
    const a = responsiveImage(BLOB + name);
    const b = responsiveImage("/bilder/" + name);
    const c = responsiveImage(SUPA + name);
    expect(a.srcSet).toBeDefined();
    expect(b.srcSet).toBe(a.srcSet);
    expect(c.srcSet).toBe(a.srcSet);
  });

  it("Bestandsbild ohne belegte kleinere Variante bleibt beim einzelnen src", () => {
    for (const name of ["ipakitine-pulver.webp", "bach-rescura-pets-tropfen-flasche-pipette.webp"]) {
      expect(M[name]).toBeUndefined();
      expect(responsiveImage(SUPA + name)).toEqual({ src: "/bilder/" + name });
    }
  });

  it("unbekanntes Bestandsbild, Varianten-Dateiname und fremde Hosts bekommen kein Manifest-srcset", () => {
    expect(responsiveImage(SUPA + "alter-hund-abc123.webp")).toEqual({ src: "/bilder/alter-hund-abc123.webp" });
    expect(bestandSrcSet(SUPA + "goood-adult-freiland-lamm-test-400.webp")).toBeNull();
    expect(responsiveImage("https://example.com/bilder/goood-adult-freiland-lamm-test.webp").srcSet).toBeUndefined();
  });

  it("Portraitbild mit Basisbreite 800: nur die echte 400er-Variante, Basis mit 800w", () => {
    const name = "leonardo-adult-gf-poultry-verpackung-hersteller.webp";
    expect(M[name].v.map((v) => v.w)).toEqual([400]);
    expect(responsiveImage(SUPA + name).srcSet).toBe(`/bilder/${name.replace(".webp", "-400.webp")} 400w, /bilder/${name} 800w`);
  });

  it("Upload-Pipeline (-w1000) unverändert: 400w, 800w, 1000w", () => {
    const r = responsiveImage(SUPA + "neu-abc123-w1000.webp");
    expect(r.srcSet).toBe("/bilder/neu-abc123-w1000-400.webp 400w, /bilder/neu-abc123-w1000-800.webp 800w, /bilder/neu-abc123-w1000.webp 1000w");
  });
});
