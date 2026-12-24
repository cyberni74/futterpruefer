import Link from "next/link";
import { AlertTriangle } from "lucide-react";
import type { TickerEntry } from "@/lib/queries";

/** Datum als TT.MM.JJJJ (Berliner Zeit). */
export function kurzDatum(d: Date | null | undefined): string {
  return d ? new Intl.DateTimeFormat("de-DE", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "Europe/Berlin" }).format(d) : "";
}

/** Herkunft einer Meldung: Hostname bei externen Links (ohne www), sonst „Futterprüfer“. */
export function meldungsQuelle(href: string | null): string {
  if (!href) return "Futterprüfer";
  if (href.startsWith("/")) return "Futterprüfer";
  try {
    return new URL(href).hostname.replace(/^www\./, "");
  } catch {
    return "Futterprüfer";
  }
}

/** Reihenfolge: Warnungen und Rückrufe zuerst, danach neueste zuerst. Es geht keine Meldung verloren. */
export function sortiereMeldungen(items: TickerEntry[]): TickerEntry[] {
  return [...items].sort((a, b) => Number(b.isWarning) - Number(a.isWarning) || (b.date?.getTime() ?? 0) - (a.date?.getTime() ?? 0));
}

/** Ruhige, datierte Meldungen mit Quelle (ersetzt das laufende Band). Reiner Text, keine Bewegung. */
export function Meldungen({ items }: { items: TickerEntry[] }) {
  if (!items.length) return null;
  const list = sortiereMeldungen(items);
  return (
    <section aria-labelledby="meldungen-h" className="rounded-2xl border border-border bg-surface p-4 md:p-5">
      <h2 id="meldungen-h" className="text-base font-extrabold">Aktuelle Meldungen</h2>
      <ul className="mt-3 grid divide-y divide-border">
        {list.map((t) => {
          const iso = t.date ? t.date.toISOString().slice(0, 10) : null;
          const extern = Boolean(t.href && !t.href.startsWith("/"));
          return (
            <li key={t.id} className="flex flex-col gap-0.5 py-2.5 first:pt-0 last:pb-0 sm:flex-row sm:gap-4">
              <span className="w-28 shrink-0 text-sm text-muted">
                {iso ? <time dateTime={iso} className="tabular-nums">{kurzDatum(t.date)}</time> : <span>ohne Datum</span>}
              </span>
              <span className="min-w-0 flex-1">
                {t.isWarning && (
                  <span className="mr-2 inline-flex items-center gap-1 rounded border border-bad px-1.5 py-0.5 align-middle text-xs font-bold text-bad">
                    <AlertTriangle className="size-3.5" aria-hidden /> Warnung
                  </span>
                )}
                {t.href ? (
                  <Link href={t.href} {...(extern ? { target: "_blank", rel: "noopener noreferrer" } : {})} className="font-semibold underline decoration-border underline-offset-4 hover:text-brand">{t.text}</Link>
                ) : (
                  <span className="font-semibold">{t.text}</span>
                )}
                <span className="block text-sm text-muted">Quelle: {meldungsQuelle(t.href)}</span>
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
