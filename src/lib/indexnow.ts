/**
 * IndexNow für futterprüfer.de – reine, testbare Logik ohne Next-Abhängigkeit.
 *
 * Grundsätze:
 * - Nur der exakt kanonische Host (Punycode xn--futterprfer-0hb.de = futterprüfer.de).
 * - Nur ausdrücklich übergebene, neu veröffentlichte, geänderte oder ausdrücklich gelöschte
 *   öffentliche kanonische URLs. Löschungen werden NIE aus einem Sitemap-Diff abgeleitet
 *   (ein DB-Fehler liefert die statische Fallback-Sitemap) und NIE aus dem gemeinsamen lastmod.
 * - Deduplizierung pro Batch, kurzer Timeout, wirft nie (Publish/Update darf nie scheitern).
 * - Sendet nur aus der Produktionsumgebung (VERCEL_ENV=production) und nie bei SITE_NOINDEX=1.
 */

export const INDEXNOW_HOST = "xn--futterprfer-0hb.de";
export const INDEXNOW_ORIGIN = `https://${INDEXNOW_HOST}`;
/** Öffentlicher IndexNow-Schlüssel (kein Geheimnis; liegt als Root-Keyfile unter public/<KEY>.txt, PR #105). */
export const INDEXNOW_KEY = "3c58b48671a7849d07cf329bedb409a9";
export const INDEXNOW_KEY_LOCATION = `${INDEXNOW_ORIGIN}/${INDEXNOW_KEY}.txt`;
export const INDEXNOW_ENDPOINT = "https://api.indexnow.org/indexnow";
export const INDEXNOW_TIMEOUT_MS = 5000;
export const INDEXNOW_MAX_URLS = 10000;

export type IndexNowChange = "created" | "updated" | "deleted";

export type IndexNowEnv = {
  VERCEL_ENV?: string;
  SITE_NOINDEX?: string;
};

export type UrlCheck = { ok: true; url: string } | { ok: false; reason: string };

const SLUG_PATH = /^\/(?:[a-z0-9\-._~!$&'()*+,;=:@]|%[0-9A-Fa-f]{2})*(?:\/(?:[a-z0-9\-._~!$&'()*+,;=:@]|%[0-9A-Fa-f]{2})*)*$/;

/** Pfade, die nie öffentlich/kanonisch sind oder nicht indexiert werden. */
const BLOCKED_PREFIXES = ["/admin", "/api", "/suche", "/vorschau", "/vorschau-testvorlage", "/_next", "/bilder", "/newsletter"];
const BLOCKED_FILES = /\.(?:txt|xml|json|ico|png|jpe?g|webp|svg|css|js|map|pdf)$/i;

/** Normalisiert eine Eingabe (Pfad oder absolute URL) und prüft sie streng. */
export function checkCanonicalUrl(input: unknown): UrlCheck {
  if (typeof input !== "string") return { ok: false, reason: "keine Zeichenkette" };
  const raw = input.trim();
  if (!raw) return { ok: false, reason: "leer" };
  if (/[\s\\]/.test(raw)) return { ok: false, reason: "Leerzeichen oder Backslash" };

  let path: string;
  if (raw.startsWith("/")) {
    if (raw.startsWith("//")) return { ok: false, reason: "protokollrelativ" };
    path = raw;
  } else {
    let u: URL;
    try {
      u = new URL(raw);
    } catch {
      return { ok: false, reason: "ungültige URL" };
    }
    if (u.protocol !== "https:") return { ok: false, reason: "nicht https" };
    if (u.username || u.password) return { ok: false, reason: "Zugangsdaten in URL" };
    if (u.port) return { ok: false, reason: "Port in URL" };
    // WHATWG-URL liefert den Host bereits als Punycode; nur der exakte kanonische Host ist erlaubt.
    if (u.hostname !== INDEXNOW_HOST) return { ok: false, reason: `fremder oder nicht kanonischer Host: ${u.hostname}` };
    if (u.search) return { ok: false, reason: "Query-Parameter" };
    if (u.hash) return { ok: false, reason: "Fragment" };
    path = u.pathname;
  }
  if (/[?#]/.test(path)) return { ok: false, reason: "Query-Parameter oder Fragment" };
  if (!SLUG_PATH.test(path)) return { ok: false, reason: "ungültiger Pfad" };
  if (path.includes("//") || path.includes("/./") || path.includes("/../") || path.endsWith("/..")) return { ok: false, reason: "ungültiger Pfad" };
  if (path.length > 1 && path.endsWith("/")) return { ok: false, reason: "Schrägstrich am Ende (nicht kanonisch)" };
  const lower = path.toLowerCase();
  for (const p of BLOCKED_PREFIXES) if (lower === p || lower.startsWith(`${p}/`)) return { ok: false, reason: `nicht öffentliche Seite: ${p}` };
  if (BLOCKED_FILES.test(lower)) return { ok: false, reason: "keine Inhaltsseite" };
  if (lower.includes("pilot")) return { ok: false, reason: "Pilot-Inhalt" };
  return { ok: true, url: path === "/" ? INDEXNOW_ORIGIN : `${INDEXNOW_ORIGIN}${path}` };
}

export type PreparedBatch = { urls: string[]; rejected: Array<{ input: unknown; reason: string }> };

/** Prüft alle ausdrücklich übergebenen Änderungen und dedupliziert sie. */
export function prepareIndexNowBatch(changes: ReadonlyArray<{ url: unknown; change?: IndexNowChange }>): PreparedBatch {
  const urls: string[] = [];
  const seen = new Set<string>();
  const rejected: PreparedBatch["rejected"] = [];
  for (const c of changes) {
    if (c.change !== undefined && c.change !== "created" && c.change !== "updated" && c.change !== "deleted") {
      rejected.push({ input: c.url, reason: "unbekannte Änderungsart" });
      continue;
    }
    const r = checkCanonicalUrl(c.url);
    if (!r.ok) {
      rejected.push({ input: c.url, reason: r.reason });
      continue;
    }
    if (seen.has(r.url)) continue;
    seen.add(r.url);
    urls.push(r.url);
  }
  return { urls: urls.slice(0, INDEXNOW_MAX_URLS), rejected };
}

export type IndexNowPayload = { host: string; key: string; keyLocation: string; urlList: string[] };

export function buildIndexNowPayload(urls: string[]): IndexNowPayload {
  return { host: INDEXNOW_HOST, key: INDEXNOW_KEY, keyLocation: INDEXNOW_KEY_LOCATION, urlList: urls };
}

/** Grund, warum in dieser Umgebung NICHT gesendet werden darf (oder null). */
export function indexNowDisabledReason(env: IndexNowEnv = process.env as IndexNowEnv): string | null {
  if (env.SITE_NOINDEX === "1") return "SITE_NOINDEX=1";
  if (env.VERCEL_ENV !== "production") return `keine Produktionsumgebung (VERCEL_ENV=${env.VERCEL_ENV ?? "nicht gesetzt"})`;
  return null;
}

export type IndexNowResult = {
  sent: boolean;
  status: number | null;
  urls: string[];
  rejected: PreparedBatch["rejected"];
  skipped: string | null;
  error: string | null;
};

type FetchLike = (input: string, init: RequestInit) => Promise<Response>;

/**
 * Meldet ausdrücklich übergebene URLs an IndexNow. Wirft nie; Fehler werden nur geloggt.
 * strict=true (CLI): bei abgelehnten URLs wird gar nichts gesendet.
 */
export async function submitIndexNow(
  changes: ReadonlyArray<{ url: unknown; change?: IndexNowChange }>,
  opts: { env?: IndexNowEnv; fetchImpl?: FetchLike; timeoutMs?: number; strict?: boolean; force?: boolean; dryRun?: boolean; log?: (m: string) => void } = {},
): Promise<IndexNowResult> {
  const log = opts.log ?? ((m: string) => console.log(m));
  const prepared = prepareIndexNowBatch(changes);
  const base = { urls: prepared.urls, rejected: prepared.rejected };
  try {
    if (opts.strict && prepared.rejected.length) return { ...base, sent: false, status: null, skipped: "abgelehnte URLs (strict)", error: null };
    if (!prepared.urls.length) return { ...base, sent: false, status: null, skipped: "keine gültigen URLs", error: null };
    const disabled = opts.force ? ((opts.env ?? (process.env as IndexNowEnv)).SITE_NOINDEX === "1" ? "SITE_NOINDEX=1" : null) : indexNowDisabledReason(opts.env);
    if (disabled) return { ...base, sent: false, status: null, skipped: disabled, error: null };
    if (opts.dryRun) return { ...base, sent: false, status: null, skipped: "dry-run", error: null };

    const doFetch = opts.fetchImpl ?? (fetch as FetchLike);
    const res = await doFetch(INDEXNOW_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify(buildIndexNowPayload(prepared.urls)),
      signal: AbortSignal.timeout(opts.timeoutMs ?? INDEXNOW_TIMEOUT_MS),
    });
    const ok = res.status === 200 || res.status === 202;
    log(`[indexnow] ${prepared.urls.length} URL(s), HTTP ${res.status}${ok ? "" : " (nicht angenommen)"}${prepared.rejected.length ? `, ${prepared.rejected.length} abgelehnt` : ""}`);
    return { ...base, sent: ok, status: res.status, skipped: null, error: ok ? null : `HTTP ${res.status}` };
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    log(`[indexnow] nicht gesendet: ${msg}`);
    return { ...base, sent: false, status: null, skipped: null, error: msg };
  }
}

/** Öffentlich sichtbar? (veröffentlicht und Veröffentlichungszeitpunkt erreicht; geplante Inhalte sind es noch nicht) */
export function isPubliclyLive(status: string | null | undefined, publishedAt: Date | null | undefined, now = new Date()): boolean {
  return status === "PUBLISHED" && !!publishedAt && publishedAt.getTime() <= now.getTime();
}

/**
 * Änderungen eines gespeicherten Inhalts (vorher → nachher).
 * - neu/aktualisiert öffentlich: neue URL als created/updated
 * - vorher öffentlich, jetzt nicht mehr (Entwurf/geplant): alte URL als ausdrücklich gelöscht
 * - Slug/Kategorie geändert: alte öffentliche URL als updated (leitet per 301 weiter)
 * - Entwurf bleibt Entwurf: nichts
 */
export function contentSaveChanges(before: { path: string; live: boolean } | null, after: { path: string; live: boolean }): Array<{ url: string; change: IndexNowChange }> {
  const out: Array<{ url: string; change: IndexNowChange }> = [];
  if (after.live) {
    out.push({ url: after.path, change: before?.live ? "updated" : "created" });
    if (before?.live && before.path !== after.path) out.push({ url: before.path, change: "updated" });
  } else if (before?.live) {
    out.push({ url: before.path, change: "deleted" });
  }
  return out;
}
