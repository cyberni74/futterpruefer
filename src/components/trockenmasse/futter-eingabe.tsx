"use client";

import { useId } from "react";
import { NAEHRSTOFFE, type FutterEingabe, type FutterErgebnis } from "@/lib/trockenmasse/rechnen";

type Props = { titel: string; wert: FutterEingabe; ergebnis: FutterErgebnis; onChange: (w: FutterEingabe) => void };

function Feld({ id, label, einheit, hinweis, value, onChange, pflicht, fehlerId }: { id: string; label: string; einheit: string; hinweis?: string; value: string; onChange: (v: string) => void; pflicht?: boolean; fehlerId?: string }) {
  return (
    <div>
      <label htmlFor={id} className="text-sm font-bold">{label}{pflicht ? <span className="text-muted font-normal"> (Pflicht)</span> : <span className="text-muted font-normal"> (optional)</span>}</label>
      <div className="mt-1 flex items-center gap-2">
        <input
          id={id} type="text" inputMode="decimal" autoComplete="off" value={value} onChange={(e) => onChange(e.target.value)}
          aria-describedby={[hinweis ? `${id}-h` : "", fehlerId ?? ""].filter(Boolean).join(" ") || undefined}
          className="min-h-11 w-full rounded-xl border border-border bg-surface px-3 text-base tabular-nums"
        />
        <span className="w-8 shrink-0 text-sm text-muted">{einheit}</span>
      </div>
      {hinweis ? <p id={`${id}-h`} className="mt-1 text-xs text-muted">{hinweis}</p> : null}
    </div>
  );
}

export function FutterEingabeSpalte({ titel, wert, ergebnis, onChange }: Props) {
  const uid = useId();
  const set = (k: keyof FutterEingabe) => (v: string) => onChange({ ...wert, [k]: v });
  const fehlerId = `${uid}-fehler`;
  return (
    <fieldset className="rounded-2xl border border-border bg-surface p-4">
      <legend className="px-1 text-base font-extrabold">{titel}</legend>
      <div className="space-y-3">
        <Feld id={`${uid}-f`} label="Feuchtigkeit" einheit="%" pflicht hinweis="Steht als „Feuchtigkeit“ oder „Feuchte“ in den Analytischen Bestandteilen. Trockenfutter meist 8 bis 12 %, Nassfutter meist 75 bis 85 %." value={wert.feuchte} onChange={set("feuchte")} fehlerId={ergebnis.status === "fehler" ? fehlerId : undefined} />
        {NAEHRSTOFFE.map((n) => <Feld key={n.key} id={`${uid}-${n.key}`} label={n.label} einheit="%" value={wert[n.key]} onChange={set(n.key)} />)}
        <Feld id={`${uid}-p`} label="Preis je kg Futter" einheit="€" hinweis="Nur, wenn Sie auch den Preis je kg Trockenmasse vergleichen möchten." value={wert.preis} onChange={set("preis")} />
      </div>
      {ergebnis.status === "fehler" ? (
        <ul id={fehlerId} role="alert" className="mt-3 list-disc space-y-1 pl-5 text-sm font-semibold text-bad">
          {ergebnis.fehler.map((f) => <li key={f}>{f}</li>)}
        </ul>
      ) : null}
    </fieldset>
  );
}
