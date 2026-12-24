"use client";

import { useMemo, useState } from "react";
import { berechne, LEERE_EINGABE, vergleiche, type FutterEingabe } from "@/lib/trockenmasse/rechnen";
import { FutterEingabeSpalte } from "./futter-eingabe";
import { VergleichTabelle } from "./vergleich-tabelle";

/** Zwei Futter eingeben, Ergebnis sofort. Nur Umrechnung, keine Bewertung. */
export function ZweiFutterRechner() {
  const [a, setA] = useState<FutterEingabe>(LEERE_EINGABE);
  const [b, setB] = useState<FutterEingabe>(LEERE_EINGABE);
  const ra = useMemo(() => berechne(a), [a]);
  const rb = useMemo(() => berechne(b), [b]);
  const oa = ra.status === "ok" ? ra : null;
  const ob = rb.status === "ok" ? rb : null;
  const v = oa && ob ? vergleiche(oa, ob) : null;
  const hinweis = !oa && !ob ? "Geben Sie für mindestens ein Futter die Feuchtigkeit ein. Für den Vergleich beide Futter ausfüllen." : oa && ob ? null : "Für den Vergleich fehlt noch die Feuchtigkeit des zweiten Futters.";
  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2">
        <FutterEingabeSpalte titel="Futter A" wert={a} ergebnis={ra} onChange={setA} />
        <FutterEingabeSpalte titel="Futter B" wert={b} ergebnis={rb} onChange={setB} />
      </div>
      <div role="status" aria-live="polite" className="rounded-2xl border border-border bg-bg-soft p-4">
        {hinweis ? <p className="text-sm text-muted">{hinweis}</p> : null}
        <VergleichTabelle a={oa} b={ob} vergleich={v} />
      </div>
    </div>
  );
}
