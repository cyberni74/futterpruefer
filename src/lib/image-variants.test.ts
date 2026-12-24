import { describe, expect, it } from "vitest";
import { hasVerifiedWidths, isVariantName, responsiveImage, variantName } from "./image-variants";

const SUPA = "https://cotopvhmsqztjtdsdnoc.supabase.co/storage/v1/object/public/bilder/alter-hund-abc123.webp";

describe("variantName", () => {
  it("hängt die Breite vor die Endung", () => {
    expect(variantName("alter-hund-abc123.webp", 400)).toBe("alter-hund-abc123-400.webp");
    expect(isVariantName("alter-hund-abc123-800.webp")).toBe(true);
    expect(isVariantName("alter-hund-abc123.webp")).toBe(false);
  });
});

describe("responsiveImage", () => {
  it("liefert für Amazon mehrere Größenstufen und eine 500-px-Standardgröße", () => {
    const r = responsiveImage("https://m.media-amazon.com/images/I/abc._AC_SL1500_.jpg");
    expect(r.src).toBe("https://m.media-amazon.com/images/I/abc._AC_SL500_.jpg");
    expect(r.srcSet).toBe(
      "https://m.media-amazon.com/images/I/abc._AC_SL300_.jpg 300w, https://m.media-amazon.com/images/I/abc._AC_SL500_.jpg 500w, https://m.media-amazon.com/images/I/abc._AC_SL800_.jpg 800w, https://m.media-amazon.com/images/I/abc._AC_SL1000_.jpg 1000w",
    );
  });

  it("nutzt lokale Varianten aus dem Manifest, sonst nur die eine URL", () => {
    const hero = responsiveImage("/brand/drei-hunde-auf-blumenwiese-hundefutter-test.webp");
    expect(hero.srcSet).toContain("-400.webp 400w");
    expect(hero.srcSet).toContain("hundefutter-test.webp 640w");
    expect(responsiveImage("/tests/unbekannt.webp")).toEqual({ src: "/tests/unbekannt.webp" });
  });

  it("gibt Bestandsbildern mit unbekannter Breite kein srcset (kein pauschales 1000w)", () => {
    expect(responsiveImage(SUPA)).toEqual({ src: "/bilder/alter-hund-abc123.webp" });
    const blob = "https://abc123.public.blob.vercel-storage.com/bilder/alter-hund-abc123.webp";
    const r = responsiveImage(blob);
    expect(r.srcSet).toBeUndefined();
    expect(JSON.stringify(r)).not.toMatch(/\d+w/);
  });

  it("Kennung nur am Dateiende vor .webp, Varianten und fremde Namen gelten nicht", () => {
    expect(hasVerifiedWidths("x-abc123-w1000.webp")).toBe(true);
    expect(hasVerifiedWidths("x-abc123.webp")).toBe(false);
    expect(hasVerifiedWidths("x-w1000-abc123.webp")).toBe(false);
    expect(hasVerifiedWidths("x-w1000.png")).toBe(false);
    expect(responsiveImage(`${SUPA.replace("alter-hund-abc123", "alter-hund-abc123-w1000-400")}`).srcSet).toBeUndefined();
  });

  it("lässt fremde Hosts und ungültige Angaben unverändert", () => {
    expect(responsiveImage("https://example.com/a.webp")).toEqual({ src: "https://example.com/a.webp" });
    expect(responsiveImage("kein-link")).toEqual({ src: "kein-link" });
  });
});
