/**
 * Rechenlogik des Zwei-Futter-Trockenmasse-Moduls (rein, ohne React).
 * Bewusst eigenständig: nichts wird aus dem Futterrechner (src/lib/futterrechner) importiert oder geändert.
 * Ein Test vergleicht die Formeln mit src/lib/futterrechner/energie.ts (nur lesend).
 */
export const NAEHRSTOFFE = [
  { key: "protein", label: "Rohprotein" },
  { key: "fett", label: "Rohfett" },
  { key: "faser", label: "Rohfaser" },
  { key: "asche", label: "Rohasche" },
] as const;
export type NaehrstoffKey = (typeof NAEHRSTOFFE)[number]["key"];

/** Rohe Eingaben aus den Feldern (Text, Dezimalkomma erlaubt). Alles außer Feuchtigkeit ist optional. */
export type FutterEingabe = { feuchte: string; preis: string } & Record<NaehrstoffKey, string>;
export const LEERE_EINGABE: FutterEingabe = { feuchte: "", protein: "", fett: "", faser: "", asche: "", preis: "" };

export type Zahl = { wert: number | null; fehler?: string };

/** Leer = nicht angegeben (null), nie 0. Ungültiger Text oder negative Werte = Fehler. */
export function parseZahl(text: string | null | undefined, name: string): Zahl {
  const t = (text ?? "").trim().replace(/\s/g, "").replace(",", ".");
  if (t === "") return { wert: null };
  if (!/^\d+(\.\d+)?$/.test(t)) return { wert: null, fehler: `${name}: bitte eine Zahl ohne Vorzeichen eingeben.` };
  const n = Number(t);
  if (!Number.isFinite(n)) return { wert: null, fehler: `${name}: bitte eine gültige Zahl eingeben.` };
  return { wert: n };
}

/** TS (%) = 100 − Feuchte. */
export const trockenmasse = (feuchte: number) => 100 - feuchte;
/** Wert in der Trockenmasse (%) = Wert ÷ TS × 100. */
export const inTrockenmasse = (wert: number, feuchte: number) => (wert / trockenmasse(feuchte)) * 100;

export type Zeile = { key: NaehrstoffKey; label: string; alsGefuettert: number; inTs: number };
export type FutterErgebnis =
  | { status: "leer" }
  | { status: "fehler"; fehler: string[] }
  | { status: "ok"; feuchte: number; ts: number; zeilen: Zeile[]; preisJeKg: number | null; preisJeKgTs: number | null };

export function berechne(e: FutterEingabe): FutterErgebnis {
  const f = parseZahl(e.feuchte, "Feuchtigkeit");
  const felder = NAEHRSTOFFE.map((n) => ({ n, z: parseZahl(e[n.key], n.label) }));
  const p = parseZahl(e.preis, "Preis");
  const fehler = [f, p, ...felder.map((x) => x.z)].flatMap((z) => (z.fehler ? [z.fehler] : []));
  if (fehler.length) return { status: "fehler", fehler };
  if (f.wert === null) return { status: "leer" };
  if (f.wert >= 100) return { status: "fehler", fehler: ["Feuchtigkeit muss unter 100 % liegen."] };
  const angegeben = felder.flatMap(({ n, z }) => (z.wert === null ? [] : [{ n, wert: z.wert }]));
  const summe = f.wert + angegeben.reduce((s, x) => s + x.wert, 0);
  if (summe > 100.0001) return { status: "fehler", fehler: [`Feuchtigkeit und Nährstoffe ergeben zusammen ${summe.toFixed(1).replace(".", ",")} %. Mehr als 100 % sind nicht möglich, bitte die Angaben prüfen.`] };
  const ts = trockenmasse(f.wert);
  return {
    status: "ok", feuchte: f.wert, ts,
    zeilen: angegeben.map(({ n, wert }) => ({ key: n.key, label: n.label, alsGefuettert: wert, inTs: inTrockenmasse(wert, f.wert!) })),
    preisJeKg: p.wert, preisJeKgTs: p.wert === null ? null : (p.wert / ts) * 100,
  };
}

export type Vergleich = {
  zeilen: { key: NaehrstoffKey; label: string; a: number; b: number; differenz: number }[];
  /** So viel Futter B (g) liefert dieselbe Trockenmasse wie 100 g Futter A. */
  grammB: number;
  preisDifferenzTs: number | null;
};
type Ok = Extract<FutterErgebnis, { status: "ok" }>;

export function vergleiche(a: Ok, b: Ok): Vergleich {
  const zeilen = a.zeilen.flatMap((za) => {
    const zb = b.zeilen.find((z) => z.key === za.key);
    return zb ? [{ key: za.key, label: za.label, a: za.inTs, b: zb.inTs, differenz: zb.inTs - za.inTs }] : [];
  });
  return { zeilen, grammB: (100 * a.ts) / b.ts, preisDifferenzTs: a.preisJeKgTs !== null && b.preisJeKgTs !== null ? b.preisJeKgTs - a.preisJeKgTs : null };
}
