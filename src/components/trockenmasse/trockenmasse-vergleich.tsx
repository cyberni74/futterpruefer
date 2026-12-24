import Link from "next/link";
import { berechne, LEERE_EINGABE } from "@/lib/trockenmasse/rechnen";
import { zahl1 } from "@/lib/trockenmasse/format";
import { ZweiFutterRechner } from "./zwei-futter-rechner";

const beispiel = (feuchte: string, protein: string) => { const r = berechne({ ...LEERE_EINGABE, feuchte, protein }); if (r.status !== "ok") throw new Error("Beispiel ungültig"); return r; };

/** Modul im Blogartikel „Trockenmasse berechnen“. Der Rechenbeispiel-Text steht ohne JavaScript im HTML. */
export function TrockenmasseVergleich() {
  const nass = beispiel("80", "10"), trocken = beispiel("10", "26");
  return (
    <section id="trockenmasse-vergleich" aria-labelledby="tm-vergleich-h" className="mt-10 rounded-3xl border border-border bg-surface p-5 md:p-6">
      <h2 id="tm-vergleich-h" className="text-2xl font-extrabold">Trockenmasse-Vergleich: zwei Futter umrechnen</h2>
      <p className="mt-2">Tragen Sie die Angaben vom Etikett („Analytische Bestandteile“) für zwei Futter ein. Der Rechner rechnet alle Werte auf die Trockenmasse um, also auf das Futter ohne Wasser. So lassen sich Nass- und Trockenfutter fair vergleichen.</p>
      <p className="mt-2 text-sm text-muted">Beispiel: Ein Nassfutter mit {zahl1(nass.feuchte)} % Feuchtigkeit und 10 % Rohprotein hat {zahl1(nass.zeilen[0].inTs)} % Rohprotein in der Trockenmasse. Ein Trockenfutter mit {zahl1(trocken.feuchte)} % Feuchtigkeit und 26 % Rohprotein hat {zahl1(trocken.zeilen[0].inTs)} %. Das Nassfutter enthält in der Trockenmasse also mehr Protein, obwohl auf dem Etikett weniger steht.</p>
      <div className="mt-4"><ZweiFutterRechner /></div>
      <p className="mt-4 text-sm text-muted">Der Rechner rechnet nur um und bewertet kein Futter. Er ersetzt keine Fütterungsberatung. Wie viel Futter Ihr Tier braucht, zeigt der <Link href="/futterrechner/hund" className="font-semibold text-brand underline">Futterrechner für Hunde</Link> und der <Link href="/futterrechner/katze" className="font-semibold text-brand underline">Futterrechner für Katzen</Link>.</p>
    </section>
  );
}
