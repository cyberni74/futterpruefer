import { readFile } from "node:fs/promises";
import path from "node:path";
import { BILDER_DATEINAME, basisDatei, blobBilderObjektUrl, supabaseBilderObjektUrl } from "@/lib/image-hosts";

/**
 * Liefert Bilder primär aus Vercel Blob, bei 404 oder Upstream-Fehler aus dem öffentlichen Supabase-Bucket.
 * Der Speicher wird nur bei einem Cache-Fehlschlag angefragt; danach liefern CDN und Browser (7 Tage / 1 Tag).
 * Nur einzelne, geprüfte Dateinamen fester Hosts, kein Weiterleiten beliebiger URLs.
 */
const OK = "public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400";
const FALLBACK = "public, max-age=300, s-maxage=300";
const FEHLER = "public, max-age=60, s-maxage=60";

type Quelle = { ok: true; body: ReadableStream | null; type: string } | { ok: false; missing: boolean };

function antwort(text: string, status: number): Response {
  return new Response(text, { status, headers: { "Cache-Control": FEHLER } });
}

/** Nur lokal: `IMAGE_STORE_LOCAL_DIR` (nie zusammen mit Blob-Token oder auf Vercel) liefert Testbilder aus einem Verzeichnis. */
async function ladeLokal(name: string): Promise<Quelle | null> {
  const dir = process.env.IMAGE_STORE_LOCAL_DIR?.trim();
  if (!dir || process.env.BLOB_READ_WRITE_TOKEN || process.env.VERCEL) return null;
  try {
    const data = await readFile(path.join(dir, name));
    return { ok: true, body: new Blob([new Uint8Array(data)]).stream(), type: "image/webp" };
  } catch {
    return { ok: false, missing: true };
  }
}

async function lade(url: string): Promise<Quelle> {
  let upstream: Response;
  try {
    upstream = await fetch(url, { next: { revalidate: 604800 }, redirect: "error" });
  } catch {
    return { ok: false, missing: false };
  }
  if (upstream.status === 404) return { ok: false, missing: true };
  // Der öffentliche Supabase-Bucket meldet fehlende Objekte als HTTP 400 mit statusCode 404.
  if (upstream.status === 400) {
    const text = await upstream.text().catch(() => "");
    const missing = /"statusCode"\s*:\s*"404"|NoSuchKey|not_found|Object not found/i.test(text);
    return { ok: false, missing };
  }
  const type = upstream.headers.get("content-type") ?? "";
  if (!upstream.ok || !type.startsWith("image/")) return { ok: false, missing: false };
  return { ok: true, body: upstream.body, type };
}

type Ergebnis = { ok: true; response: Response } | { ok: false; missing: boolean };

/** Blob zuerst, dann Supabase. `missing` nur, wenn beide Quellen die Datei sicher nicht kennen. */
async function ausQuellen(name: string): Promise<Ergebnis | null> {
  const blobUrl = blobBilderObjektUrl(name);
  const supabaseUrl = supabaseBilderObjektUrl(name);
  if (!blobUrl || !supabaseUrl) return null;
  const blob = (await ladeLokal(name)) ?? (await lade(blobUrl));
  const quelle = blob.ok ? blob : await lade(supabaseUrl);
  if (quelle.ok) {
    return { ok: true, response: new Response(quelle.body, { status: 200, headers: { "Content-Type": quelle.type, "Cache-Control": OK, "X-Content-Type-Options": "nosniff" } }) };
  }
  return { ok: false, missing: blob.ok === false && blob.missing && quelle.missing };
}

export async function GET(_request: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  if (!BILDER_DATEINAME.test(name)) return antwort("Ungültiger Dateiname", 400);

  const direkt = await ausQuellen(name);
  if (!direkt) return antwort("Ungültiger Dateiname", 400);
  if (direkt.ok) return direkt.response;

  // Fehlt nur die Größenvariante, liefern wir die Basisdatei, damit kein kaputtes Bild erscheint.
  // Kurz gecacht, damit eine später hochgeladene Variante bald greift.
  const basis = direkt.missing ? basisDatei(name) : null;
  if (basis && BILDER_DATEINAME.test(basis)) {
    const ersatz = await ausQuellen(basis);
    if (ersatz?.ok) {
      const headers = new Headers(ersatz.response.headers);
      headers.set("Cache-Control", FALLBACK);
      return new Response(ersatz.response.body, { status: 200, headers });
    }
    if (ersatz && !ersatz.missing) return antwort("Bild nicht erreichbar", 502);
  }

  return direkt.missing ? antwort("Nicht gefunden", 404) : antwort("Bild nicht erreichbar", 502);
}
