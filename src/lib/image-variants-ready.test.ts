import { describe, expect, it } from "vitest";
import { responsiveImage } from "./image-variants";

const BASE = "https://cotopvhmsqztjtdsdnoc.supabase.co/storage/v1/object/public/bilder";

describe("responsiveImage: nur geprüfte Upload-Dateien bekommen ein srcset", () => {
  it("Datei der Upload-Pipeline (-w1000): 400w, 800w, 1000w", () => {
    const r = responsiveImage(`${BASE}/alter-hund-abc123-w1000.webp`);
    expect(r.src).toBe("/bilder/alter-hund-abc123-w1000.webp");
    expect(r.srcSet).toBe("/bilder/alter-hund-abc123-w1000-400.webp 400w, /bilder/alter-hund-abc123-w1000-800.webp 800w, /bilder/alter-hund-abc123-w1000.webp 1000w");
  });

  it("Bestandsdatei ohne Kennung: nur src, kein Descriptor", () => {
    expect(responsiveImage(`${BASE}/alter-hund-abc123.webp`)).toEqual({ src: "/bilder/alter-hund-abc123.webp" });
  });

  it("macht aus einer Variante keine weitere Variante", () => {
    expect(responsiveImage(`${BASE}/alter-hund-abc123-w1000-400.webp`)).toEqual({ src: "/bilder/alter-hund-abc123-w1000-400.webp" });
  });
});
