import masse from "@/data/bilder-masse.json";
import { amazonSizedUrl, isAmazonHotlink } from "./image-hosts";

/**
 * Pixelmaße von Inline-Bildern in Artikeltexten (gemessen an den Dateien, damit der Browser den Platz vor dem Laden freihält).
 * Schlüssel: `bilder/<Datei>` (Bucket bzw. Blob) und `amazon/<Bild-ID>` (gemessen bei 500 px Kantenlänge).
 */
const MASSE = masse as unknown as Record<string, [number, number]>;

/** Größte Breite für Amazon-Bilder im Fließtext. Der Lesebereich ist höchstens 768 px breit. */
export const AMAZON_INLINE_MAX = 800;
const AMAZON_STUFEN = [500, 800] as const;
const INLINE_SIZES = "(min-width: 768px) 736px, 100vw";

function name(src: string): string | null {
  try {
    const url = new URL(src);
    const last = url.pathname.split("/").pop() ?? "";
    return /^[A-Za-z0-9][A-Za-z0-9._-]*\.(?:webp|png|jpe?g|avif)$/.test(last) ? last : null;
  } catch {
    return null;
  }
}

/** Maße eines Bucket-/Blob-Bildes, sonst null. */
export function bucketBildMasse(src: string): { width: number; height: number } | null {
  if (!/\/bilder\//.test(src)) return null;
  const n = name(src);
  const m = n ? MASSE[`bilder/${n}`] : undefined;
  return m ? { width: m[0], height: m[1] } : null;
}

export type InlineAmazon = { src: string; srcSet: string; sizes: string; width?: number; height?: number };

/**
 * Amazon-Bild im Fließtext in passender Größe statt SL1500: höchstens 800 px, dazu srcset 500/800.
 * Breite und Höhe aus dem gemessenen Seitenverhältnis (sonst weggelassen).
 */
export function inlineAmazon(src: string): InlineAmazon | null {
  if (!isAmazonHotlink(src)) return null;
  const asked = Number(/SL(\d+)_/.exec(src)?.[1]);
  const target = Math.min(Number.isFinite(asked) && asked > 0 ? asked : AMAZON_INLINE_MAX, AMAZON_INLINE_MAX);
  const stufen = [...AMAZON_STUFEN.filter((w) => w <= target)];
  if (!stufen.includes(target as never)) stufen.push(target as never);
  const id = /\/images\/I\/([^.]+)\./.exec(src)?.[1];
  const m = id ? MASSE[`amazon/${id}`] : undefined;
  const scale = m ? target / Math.max(m[0], m[1]) : 0;
  return {
    src: amazonSizedUrl(src, target),
    srcSet: stufen.map((w) => `${amazonSizedUrl(src, w)} ${w}w`).join(", "),
    sizes: INLINE_SIZES,
    ...(m ? { width: Math.round(m[0] * scale), height: Math.round(m[1] * scale) } : {}),
  };
}
