import { BILDER_DATEINAME, blobBilderObjektUrl, supabaseBilderObjektUrl } from "@/lib/image-hosts";

/**
 * Liefert Bilder primär aus Vercel Blob, bei 404 oder Upstream-Fehler aus dem öffentlichen Supabase-Bucket.
 * Der Speicher wird nur bei einem Cache-Fehlschlag angefragt; danach liefern CDN und Browser (7 Tage / 1 Tag).
 * Nur einzelne, geprüfte Dateinamen fester Hosts, kein Weiterleiten beliebiger URLs.
 */
const OK = "public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400";
const FEHLER = "public, max-age=60, s-maxage=60";

type Quelle = { ok: true; body: ReadableStream | null; type: string } | { ok: false; missing: boolean };

function antwort(text: string, status: number): Response {
  return new Response(text, { status, headers: { "Cache-Control": FEHLER } });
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

export async function GET(_request: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  if (!BILDER_DATEINAME.test(name)) return antwort("Ungültiger Dateiname", 400);
  const blobUrl = blobBilderObjektUrl(name);
  const supabaseUrl = supabaseBilderObjektUrl(name);
  if (!blobUrl || !supabaseUrl) return antwort("Ungültiger Dateiname", 400);

  const blob = await lade(blobUrl);
  if (blob.ok) {
    return new Response(blob.body, { status: 200, headers: { "Content-Type": blob.type, "Cache-Control": OK, "X-Content-Type-Options": "nosniff" } });
  }

  const supabase = await lade(supabaseUrl);
  if (supabase.ok) {
    return new Response(supabase.body, { status: 200, headers: { "Content-Type": supabase.type, "Cache-Control": OK, "X-Content-Type-Options": "nosniff" } });
  }

  if (blob.missing && supabase.missing) return antwort("Nicht gefunden", 404);
  return antwort("Bild nicht erreichbar", 502);
}
