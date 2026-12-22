/** Erlaubte Bild-Hosts für Anzeige und Speichern. Ohne Zugangsdaten, auch aus next.config importierbar. */

export const SUPABASE_IMAGE_HOST = "cotopvhmsqztjtdsdnoc.supabase.co";
export const BILDER_BUCKET = "bilder";
/** Amazon-Galerie, nur Hotlink. Kein Rehost über den Next-Image-Optimizer. */
export const AMAZON_IMAGE_HOST = "m.media-amazon.com";
/** Öffentlicher Vercel-Blob-Store der Website. Dateien liegen unter `/bilder/<Datei>`. */
export const VERCEL_BLOB_IMAGE_HOST = "xwpsp3svpsdhnsdw.public.blob.vercel-storage.com";
export const DEFAULT_BLOB_BILDER_BASE_URL = `https://${VERCEL_BLOB_IMAGE_HOST}/bilder`;
const BLOB_HOST_SUFFIX = ".public.blob.vercel-storage.com";
const BLOB_STORE_HOST = /^[a-z0-9]+\.public\.blob\.vercel-storage\.com$/;

function httpsUrl(value: string): URL | null {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" || url.username || url.password || url.port) return null;
  return url;
}

function istBlobStoreHost(host: string): boolean {
  return BLOB_STORE_HOST.test(host);
}

/**
 * Basis-URL der Blob-Bilder. Standard ist der Store der Website.
 * `VERCEL_BLOB_BILDER_BASE_URL` darf nur https, einen Blob-Store-Host und den Pfad `/bilder` setzen.
 * Ungültige Werte fallen auf den Standard zurück, damit kein fremder Host angefragt wird.
 */
export function blobBilderBaseUrl(): string {
  const raw = process.env.VERCEL_BLOB_BILDER_BASE_URL?.trim() ?? "";
  if (!raw) return DEFAULT_BLOB_BILDER_BASE_URL;
  const url = httpsUrl(raw);
  if (!url || url.search || url.hash) return DEFAULT_BLOB_BILDER_BASE_URL;
  if (!istBlobStoreHost(url.hostname)) return DEFAULT_BLOB_BILDER_BASE_URL;
  const path = url.pathname.replace(/\/+$/, "") || "/";
  if (path !== "/bilder") return DEFAULT_BLOB_BILDER_BASE_URL;
  return `https://${url.hostname}/bilder`;
}

/** Einzelner Dateiname im Bucket: Buchstaben, Ziffern, Punkt, Bindestrich, Unterstrich; Endung Bild; kein Pfad. */
export const BILDER_DATEINAME = /^(?!.*\.\.)[A-Za-z0-9][A-Za-z0-9._-]{0,200}\.(?:webp|png|jpe?g|avif)$/;

/** Baut die Objekt-URL nur aus geprüftem Basis-Host und geprüftem Dateinamen. */
export function bilderObjektUrl(base: string, name: string): string | null {
  if (!BILDER_DATEINAME.test(name)) return null;
  const root = httpsUrl(base.endsWith("/") ? base : `${base}/`);
  if (!root || root.search || root.hash) return null;
  let url: URL;
  try {
    url = new URL(name, root);
  } catch {
    return null;
  }
  const expectedPath = `${root.pathname.replace(/\/+$/, "")}/${name}`;
  if (url.protocol !== "https:" || url.hostname !== root.hostname || url.username || url.password || url.port || url.search || url.hash) return null;
  if (url.pathname !== expectedPath) return null;
  return url.toString();
}

export function blobBilderObjektUrl(name: string): string | null {
  return bilderObjektUrl(blobBilderBaseUrl(), name);
}

export function supabaseBilderObjektUrl(name: string): string | null {
  return bilderObjektUrl(`https://${SUPABASE_IMAGE_HOST}/storage/v1/object/public/${BILDER_BUCKET}`, name);
}

/** Galeriebild von m.media-amazon.com/images/I/…, https, ohne Zugangsdaten. */
export function isAmazonHotlink(value: string): boolean {
  const url = httpsUrl(value.trim());
  if (!url) return false;
  return url.hostname === AMAZON_IMAGE_HOST && url.pathname.startsWith("/images/I/");
}

/** Eigener Auslieferungspfad: Bilder aus Blob bzw. dem Supabase-Bucket laufen über Vercel (CDN-Cache). */
export const BILDER_PROXY_PREFIX = "/bilder/";

function proxyPfad(name: string): string | null {
  return BILDER_DATEINAME.test(name) ? `${BILDER_PROXY_PREFIX}${name}` : null;
}

function blobDateiname(url: URL): string | null {
  const prefix = "/bilder/";
  if (!url.pathname.startsWith(prefix)) return null;
  const name = url.pathname.slice(prefix.length);
  return proxyPfad(name) ? name : null;
}

/** Leere Angabe, eigene relative Uploads, `/bilder/<Datei>`, Blob-URLs, der öffentliche Supabase-Bucket oder ein Amazon-Galerie-Hotlink. */
export function isAllowedImageUrl(value: string): boolean {
  const v = value.trim();
  if (v === "" || v.startsWith("/uploads/") || v.startsWith("/demo/")) return true;
  if (v.startsWith(BILDER_PROXY_PREFIX)) return BILDER_DATEINAME.test(v.slice(BILDER_PROXY_PREFIX.length));
  const url = httpsUrl(v);
  if (!url) return false;
  const host = url.hostname;
  if (host.endsWith(BLOB_HOST_SUFFIX) && host.length > BLOB_HOST_SUFFIX.length) return true;
  if (host === AMAZON_IMAGE_HOST && url.pathname.startsWith("/images/I/")) return true;
  return host === SUPABASE_IMAGE_HOST && url.pathname.startsWith(`/storage/v1/object/public/${BILDER_BUCKET}/`);
}

/**
 * Amazon-Galeriebild in einer festen Breite: ersetzt den Größenteil (z. B. `._AC_SL1500_.`) durch `._AC_SL<px>_.`.
 * Ohne Größenteil wird er vor der Dateiendung ergänzt. Andere Hosts bleiben unverändert.
 */
export function amazonSizedUrl(value: string, px: number): string {
  if (!isAmazonHotlink(value)) return value;
  const url = new URL(value.trim());
  const sized = `._AC_SL${px}_`;
  url.pathname = /\._[^/]*?SL\d+_(?=\.)/.test(url.pathname)
    ? url.pathname.replace(/\._[^/]*?SL\d+_(?=\.)/, sized)
    : url.pathname.replace(/\.(jpe?g|png|webp)$/i, `${sized}.$1`);
  return url.toString();
}

/**
 * Bild-URL für die Anzeige: Dateien im Blob-Store oder im öffentlichen Bucket „bilder“ werden zu `/bilder/<Datei>`
 * (Route lädt sie einmal vom Speicher und liefert sie danach aus dem Vercel-Cache). Alles andere bleibt unverändert.
 */
export function viaVercel(src: string): string {
  try {
    const url = new URL(src);
    if (url.protocol !== "https:" || url.username || url.password || url.port) return src;
    const supabasePrefix = `/storage/v1/object/public/${BILDER_BUCKET}/`;
    if (url.hostname === SUPABASE_IMAGE_HOST && url.pathname.startsWith(supabasePrefix)) {
      return proxyPfad(url.pathname.slice(supabasePrefix.length)) ?? src;
    }
    const blobHosts = new Set([VERCEL_BLOB_IMAGE_HOST, new URL(blobBilderBaseUrl()).hostname]);
    if (blobHosts.has(url.hostname)) {
      const name = blobDateiname(url);
      return name ? `${BILDER_PROXY_PREFIX}${name}` : src;
    }
    return src;
  } catch {
    return src;
  }
}

/** `<basis>-400.webp` oder `<basis>-800.webp` → `<basis>.webp`, sonst null (Rückfall, wenn nur die Größenvariante fehlt). */
export function basisDatei(name: string): string | null {
  const m = /^(.+)-(?:400|800)\.webp$/.exec(name);
  return m ? `${m[1]}.webp` : null;
}
