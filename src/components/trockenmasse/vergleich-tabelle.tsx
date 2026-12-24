import type { FutterErgebnis, Vergleich } from "@/lib/trockenmasse/rechnen";
import { differenzPp, euro, zahl0, zahl1 } from "@/lib/trockenmasse/format";

type Ok = Extract<FutterErgebnis, { status: "ok" }>;

/** Ergebnis: Werte wie gefüttert und in der Trockenmasse, bei zwei vollständigen Futtern mit Differenz. Ohne Wertung. */
export function VergleichTabelle({ a, b, vergleich }: { a: Ok | null; b: Ok | null; vergleich: Vergleich | null }) {
  const quelle = a ?? b;
  if (!quelle) return null;
  const zeilen = [...new Map([...(a?.zeilen ?? []), ...(b?.zeilen ?? [])].map((z) => [z.key, z.label])).entries()];
  const finde = (r: Ok | null, key: string) => r?.zeilen.find((z) => z.key === key);
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-sm">
        <caption className="pb-2 text-left text-sm text-muted">Fett gedruckt: Wert in der Trockenmasse. Grau: Angabe auf dem Etikett.</caption>
        <thead>
          <tr className="border-b-2 border-border text-left">
            <th scope="col" className="py-2 pr-3">Angabe</th>
            <th scope="col" className="px-1.5 py-2">Futter A<span className="block text-xs font-normal text-muted">Trockenmasse</span></th>
            <th scope="col" className="px-1.5 py-2">Futter B<span className="block text-xs font-normal text-muted">Trockenmasse</span></th>
            {vergleich ? <th scope="col" className="px-1.5 py-2">B zu A</th> : null}
          </tr>
        </thead>
        <tbody>
          <tr className="border-b border-border">
            <th scope="row" className="py-2 pr-3 text-left font-semibold">Trockenmasse</th>
            <td className="px-2 py-2 tabular-nums">{a ? `${zahl1(a.ts)} %` : "–"}</td>
            <td className="px-2 py-2 tabular-nums">{b ? `${zahl1(b.ts)} %` : "–"}</td>
            {vergleich ? <td className="px-2 py-2 tabular-nums">{differenzPp(b!.ts - a!.ts)}</td> : null}
          </tr>
          {zeilen.map(([key, label]) => {
            const za = finde(a, key), zb = finde(b, key), v = vergleich?.zeilen.find((z) => z.key === key);
            return (
              <tr key={key} className="border-b border-border">
                <th scope="row" className="py-2 pr-3 text-left font-semibold">{label}</th>
                <td className="px-1.5 py-2 tabular-nums">{za ? <><span className="block text-xs text-muted">Etikett {zahl1(za.alsGefuettert)} %</span><strong>{zahl1(za.inTs)} %</strong></> : "–"}</td>
                <td className="px-1.5 py-2 tabular-nums">{zb ? <><span className="block text-xs text-muted">Etikett {zahl1(zb.alsGefuettert)} %</span><strong>{zahl1(zb.inTs)} %</strong></> : "–"}</td>
                {vergleich ? <td className="px-2 py-2 tabular-nums">{v ? differenzPp(v.differenz) : "–"}</td> : null}
              </tr>
            );
          })}
          {(a?.preisJeKg != null || b?.preisJeKg != null) ? (
            <tr className="border-b border-border">
              <th scope="row" className="py-2 pr-3 text-left font-semibold">Preis je kg Trockenmasse</th>
              <td className="px-1.5 py-2 tabular-nums">{a?.preisJeKgTs != null ? <><span className="block text-xs text-muted">Etikett {euro(a.preisJeKg!)}</span><strong>{euro(a.preisJeKgTs)}</strong></> : "–"}</td>
              <td className="px-1.5 py-2 tabular-nums">{b?.preisJeKgTs != null ? <><span className="block text-xs text-muted">Etikett {euro(b.preisJeKg!)}</span><strong>{euro(b.preisJeKgTs)}</strong></> : "–"}</td>
              {vergleich ? <td className="px-2 py-2 tabular-nums">{vergleich.preisDifferenzTs != null ? `${vergleich.preisDifferenzTs > 0 ? "+" : vergleich.preisDifferenzTs < 0 ? "−" : "±"}${euro(Math.abs(vergleich.preisDifferenzTs))}` : "–"}</td> : null}
            </tr>
          ) : null}
        </tbody>
      </table>
      {vergleich ? <p className="mt-3 text-sm">Gleiche Trockenmasse wie 100 g Futter A liefern etwa <strong>{zahl0(vergleich.grammB)} g Futter B</strong>.</p> : null}
    </div>
  );
}
