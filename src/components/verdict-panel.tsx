import Link from "next/link";
import { methodikLabel } from "@/lib/methodik-label";
import { CalendarClock, Check, Info, X } from "lucide-react";
import { alleinfutterDeckelHinweis } from "@/lib/deckel-hinweis";
import { CRITERIA, type Scores } from "@/lib/scoring";
import { formatDate } from "@/lib/site";
import { CriteriaBars, type CriteriaBarItem } from "./criteria-bars";
import { DeckelHinweis } from "./deckel-hinweis";
import { ScoreRing } from "./score-ring";
import { WarningBanner } from "./warning-banners";

export type VerdictData = Scores & {
  totalScore: number;
  verdict: string;
  pros: string[];
  cons: string[];
  updatedAt: Date | string | null;
  harmfulReason?: string | null;
  /** DB-Feld methodikVersion: „1“ = Ampel nach den Grenzen von Version 1. */
  methodikVersion?: string | null;
};

/** Testergebnis-Box (früher „Fazit“; das einzige Fazit-H2 ist das SEO-Fazit): Punkte-Ring, Kriterien-Balken, Klartext-Fazit, Pro/Contra. */
/** Belegte Prüfgrundlage neben dem Ergebnis: nur Angaben, die aus dem Datensatz stammen. */
export type Pruefgrundlage = { testedAt?: Date | string | null; author?: React.ReactNode; quellenHref?: string | null };

export function VerdictPanel({ data, showWarning = false, bars, capNote, safetyWarning, grundlage }: { data: VerdictData; showWarning?: boolean; bars?: CriteriaBarItem[]; capNote?: string; safetyWarning?: string; grundlage?: Pruefgrundlage }) {
  const scores = Object.fromEntries(CRITERIA.map((c) => [c.key, Number(data?.[c.key] ?? 0) || 0])) as Scores;
  const gewertet = Number(data?.totalScore ?? 0) || 0;
  // Eigene Balken (Ergänzungsfutter) bringen den Hinweis mit. Sonst aus den sechs Teilwerten.
  const hinweis = capNote !== undefined ? capNote : bars ? "" : alleinfutterDeckelHinweis(scores, gewertet, data?.methodikVersion);
  const pros = (data?.pros ?? []).map((p) => p?.trim()).filter(Boolean);
  const cons = (data?.cons ?? []).map((p) => p?.trim()).filter(Boolean);
  const updated = data?.updatedAt ? new Date(data.updatedAt) : null;
  const tested = grundlage?.testedAt ? new Date(grundlage.testedAt) : null;
  const testedOk = tested && !Number.isNaN(tested.getTime()) ? tested : null;
  const methodikText = methodikLabel(data?.methodikVersion);
  return (
    <section aria-labelledby="fazit-heading" className="overflow-hidden rounded-2xl border border-border bg-surface">
      {showWarning && <WarningBanner scoreHarmful={scores.scoreHarmful} reason={data?.harmfulReason} flush />}
      {safetyWarning ? <WarningBanner scoreHarmful={0} title="Warnhinweis: Sicherheit" reason={safetyWarning} flush /> : null}
      <div className="p-4 md:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="fazit-heading" className="text-2xl font-extrabold">Testergebnis</h2>
          {updated && !Number.isNaN(updated.getTime()) && (
            <p className="flex items-center gap-1.5 text-xs text-muted">
              <CalendarClock className="size-4" aria-hidden />
              Zuletzt aktualisiert: <time dateTime={updated.toISOString()}>{formatDate(updated)}</time>
            </p>
          )}
        </div>
        {grundlage && (
          <dl className="mt-3 flex flex-wrap gap-x-6 gap-y-1 border-y border-border py-2 text-sm">
            {testedOk && <div className="flex gap-1.5"><dt className="text-muted">Getestet am</dt><dd className="font-semibold"><time dateTime={testedOk.toISOString()}>{formatDate(testedOk)}</time></dd></div>}
            {grundlage.author && <div className="flex gap-1.5"><dt className="text-muted">Autor</dt><dd className="font-semibold">{grundlage.author}</dd></div>}
            <div className="flex gap-1.5"><dt className="text-muted">Bewertung nach</dt><dd className="font-semibold"><Link href="/methodik" className="text-brand underline underline-offset-2">{methodikText}</Link></dd></div>
            {grundlage.quellenHref && <div className="flex gap-1.5"><dt className="text-muted">Quellen</dt><dd className="font-semibold"><a href={grundlage.quellenHref} className="text-brand underline underline-offset-2">im Artikel</a></dd></div>}
          </dl>
        )}
        <div className="mt-4 flex flex-col items-center gap-6 md:flex-row md:items-center md:gap-8">
          <ScoreRing score={gewertet} methodikVersion={data?.methodikVersion} />
          <div className="w-full flex-1">
            <CriteriaBars scores={scores} items={bars} methodikVersion={data?.methodikVersion} />
          </div>
        </div>
        <DeckelHinweis text={hinweis} />
        {data?.verdict?.trim() && <p className="mt-5 text-lg font-medium leading-relaxed">{data.verdict}</p>}
        {(pros.length > 0 || cons.length > 0) && (
          <div className="mt-5 grid gap-3 md:grid-cols-2">
            {pros.length > 0 && (
              <div className="rounded-xl bg-good-soft p-4">
                <h3 className="mb-2 text-sm font-bold uppercase tracking-wide text-good">Pro</h3>
                <ul className="space-y-2">
                  {pros.map((p) => (
                    <li key={p} className="flex gap-2"><Check className="mt-0.5 size-5 shrink-0 text-good" strokeWidth={3} aria-label="Pro:" /><span>{p}</span></li>
                  ))}
                </ul>
              </div>
            )}
            {cons.length > 0 && (
              <div className="rounded-xl bg-bad-soft p-4">
                <h3 className="mb-2 text-sm font-bold uppercase tracking-wide text-bad">Contra</h3>
                <ul className="space-y-2">
                  {cons.map((p) => (
                    <li key={p} className="flex gap-2"><X className="mt-0.5 size-5 shrink-0 text-bad" strokeWidth={3} aria-label="Contra:" /><span>{p}</span></li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
        <Link href="/methodik" className="mt-6 inline-flex min-h-11 items-center gap-1.5 text-sm font-bold text-brand hover:underline">
          <Info className="size-4" aria-hidden /> So bewerten wir
        </Link>
      </div>
    </section>
  );
}
