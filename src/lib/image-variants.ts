import manifest from "@/data/image-variants.json";
import { amazonSizedUrl, BILDER_BUCKET, isAmazonHotlink, SUPABASE_IMAGE_HOST, VERCEL_BLOB_IMAGE_HOST, viaVercel } from "./image-hosts";

/** Breiten der vorab erzeugten Varianten (Supabase-Bucket „bilder“). Die Originaldatei ist die größte Stufe. */
export const VARIANT_WIDTHS = [400, 800] as const;
/** Amazon-Größenstufen über den Suffix `._AC_SL<px>_.`. */
export const AMAZON_WIDTHS = [300, 500, 800, 1000] as const;
/**
 * Breite der Basisdatei im srcset. Die Upload-Pipeline begrenzt sie auf MAX_IMAGE_WIDTH (1000 px) und
 * verlangt mindestens ebenso viel (nie hochskaliert). Nur Dateien mit der Kennung `-w1000` vor der Endung
 * stammen aus dieser Pipeline; für sie sind 400w/800w/1000w nachweislich real.
 */
export const ORIGINAL_WIDTH = 1000;
/** Dateikennung der geprüften Upload-Pipeline: `name-abc123-w1000.webp`. */
export const VERIFIED_MARK = `-w${ORIGINAL_WIDTH}`;

/** Bestandsbilder (ohne Kennung) haben unbekannte Breiten und bekommen kein srcset. */
export function hasVerifiedWidths(name: string): boolean {
  return name.endsWith(`${VERIFIED_MARK}.webp`);
}

const BUCKET_PREFIX = `/storage/v1/object/public/${BILDER_BUCKET}/`;

/** `x.webp` wird zu `x-400.webp`. */
export function variantName(name: string, width: number): string {
  return name.replace(/\.webp$/, `-${width}.webp`);
}

export function isVariantName(name: string): boolean {
  return VARIANT_WIDTHS.some((w) => name.endsWith(`-${w}.webp`));
}

type LocalEntry = { w: number; h?: number; v: { w: number; src: string }[] };
const LOCAL = manifest as Record<string, LocalEntry>;

/** Echte Pixelmaße lokaler Bilder (public/…), sonst null. */
export function intrinsicSize(src: string | null | undefined): { width: number; height: number } | null {
  if (!src) return null;
  const entry = LOCAL[src];
  if (!entry?.h) return null;
  return { width: entry.w, height: entry.h };
}

export type ResponsiveImage = { src: string; srcSet?: string };

/**
 * Bild-URL plus srcset aus vorab erzeugten Varianten. Ohne bekannte Varianten bleibt es bei der einen URL.
 * Bucket/Blob: nur Dateien der geprüften Upload-Pipeline (Kennung `-w1000`) bekommen ein srcset mit
 * 400w/800w/1000w. Bestandsbilder mit unbekannter Breite bleiben bei der einen URL: lieber kein
 * Descriptor als ein falscher (-400/-800 wären bei schmalen Altbildern nicht 400/800 px breit).
 */
export function responsiveImage(src: string): ResponsiveImage {
  const r = responsiveImageRoh(src);
  // Bucket-Bilder laufen über /bilder/… (Vercel-Cache) statt direkt von Supabase
  return { src: viaVercel(r.src), ...(r.srcSet ? { srcSet: r.srcSet.split(", ").map((e) => { const i = e.lastIndexOf(" "); return `${viaVercel(e.slice(0, i))}${e.slice(i)}`; }).join(", ") } : {}) };
}

function responsiveImageRoh(src: string): ResponsiveImage {
  if (isAmazonHotlink(src)) {
    return {
      src: amazonSizedUrl(src, 500),
      srcSet: AMAZON_WIDTHS.map((w) => `${amazonSizedUrl(src, w)} ${w}w`).join(", "),
    };
  }
  const local = LOCAL[src];
  if (local) {
    const steps = [...local.v.map((v) => `${v.src} ${v.w}w`), `${src} ${local.w}w`];
    return { src, srcSet: steps.join(", ") };
  }
  try {
    const url = new URL(src);
    const blobPrefix = "/bilder/";
    const name = url.hostname === SUPABASE_IMAGE_HOST && url.pathname.startsWith(BUCKET_PREFIX)
      ? url.pathname.slice(BUCKET_PREFIX.length)
      : url.hostname === VERCEL_BLOB_IMAGE_HOST && url.pathname.startsWith(blobPrefix)
        ? url.pathname.slice(blobPrefix.length)
        : "";
    if (url.protocol === "https:" && name && hasVerifiedWidths(name)) {
      if (/^[a-z0-9]+(?:-[a-z0-9]+)*\.webp$/.test(name) && !isVariantName(name)) {
        const at = (n: string) => url.hostname === VERCEL_BLOB_IMAGE_HOST
          ? `https://${VERCEL_BLOB_IMAGE_HOST}${blobPrefix}${n}`
          : `https://${SUPABASE_IMAGE_HOST}${BUCKET_PREFIX}${n}`;
        const steps = [...VARIANT_WIDTHS.map((w) => `${at(variantName(name, w))} ${w}w`), `${src} ${ORIGINAL_WIDTH}w`];
        return { src, srcSet: steps.join(", ") };
      }
    }
  } catch {
    // relative oder ungültige URL: keine Varianten
  }
  return { src };
}
