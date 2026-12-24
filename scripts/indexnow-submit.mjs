#!/usr/bin/env node
/**
 * IndexNow: gezielte, ausdrückliche Einreichung verifizierter kanonischer URLs von futterprüfer.de.
 *
 *   npx tsx scripts/indexnow-submit.mjs --dry-run https://xn--futterprfer-0hb.de/tests
 *   npx tsx scripts/indexnow-submit.mjs --submit  https://xn--futterprfer-0hb.de/tests
 *
 * - Strict: wird auch nur eine URL abgelehnt (fremder Host, ASCII-Redirect-Domain, localhost,
 *   *.vercel.app, /admin, /api, /suche, Query, Pilot …), wird NICHTS gesendet.
 * - Es gibt bewusst keinen Sitemap-Modus: Löschungen werden nie aus einem Sitemap-Diff abgeleitet.
 * - Ohne --submit läuft das Skript als Dry-Run. --submit sendet wirklich (auch ohne VERCEL_ENV).
 * - Exit-Code 0 nur, wenn Dry-Run gültig bzw. IndexNow mit HTTP 200/202 antwortet.
 */
import { submitIndexNow, buildIndexNowPayload, INDEXNOW_ENDPOINT, INDEXNOW_KEY_LOCATION } from "../src/lib/indexnow.ts";

const args = process.argv.slice(2);
const submit = args.includes("--submit");
const urls = args.filter((a) => !a.startsWith("--"));
const unknown = args.filter((a) => a.startsWith("--") && a !== "--submit" && a !== "--dry-run");
if (unknown.length || !urls.length) {
  console.error("Verwendung: npx tsx scripts/indexnow-submit.mjs [--dry-run|--submit] <kanonische URL> [...]");
  process.exit(2);
}

const changes = urls.map((url) => ({ url, change: "updated" }));
const result = await submitIndexNow(changes, { strict: true, force: true, dryRun: !submit, timeoutMs: 15000 });

console.log(JSON.stringify({
  modus: submit ? "submit" : "dry-run",
  endpoint: INDEXNOW_ENDPOINT,
  keyLocation: INDEXNOW_KEY_LOCATION,
  urls: result.urls,
  abgelehnt: result.rejected,
  uebersprungen: result.skipped,
  httpStatus: result.status,
  gesendet: result.sent,
  fehler: result.error,
  payload: buildIndexNowPayload(result.urls),
}, null, 2));

if (result.rejected.length) process.exit(1);
if (!submit) process.exit(result.urls.length ? 0 : 1);
process.exit(result.sent ? 0 : 1);
