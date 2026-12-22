/** Thematische Auswahl „Ähnliche Tests“ (rein, ohne Datenbank). */
const STOP = new Set(["im", "test", "und", "für", "mit", "der", "die", "das", "ohne", "von", "hund", "hunde", "hunden", "katze", "katzen", "geprüft", "futter", "was", "wie"]);
const tokens = (s: string) => new Set(s.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter((w) => w.length > 3 && !STOP.has(w)));

/**
 * Wählt aus den Kandidaten (schon nach Punkten sortiert) die thematisch nächsten: gemeinsame Stichwörter zählen dreifach,
 * gleiches Hauptstichwort dreifach, gemeinsame Titelwörter einfach. Gleichstand: bessere Punktzahl (Reihenfolge der Kandidaten).
 * Ohne Überschneidung gibt es keinen Treffer (dann greift die Rangliste).
 */
export function themedNeighborIds(
  self: { title: string; keyword: string; keywords: readonly string[] },
  candidates: ReadonlyArray<{ id: string; title: string; keyword: string; keywords: readonly string[] }>,
  take: number,
): string[] {
  const mine = new Set(self.keywords.map((k) => k.trim().toLowerCase()).filter(Boolean));
  const myTitle = tokens(`${self.title} ${self.keyword}`);
  const scored = candidates.map((c, index) => {
    const kw = c.keywords.filter((k) => mine.has(k.trim().toLowerCase())).length;
    const same = self.keyword && c.keyword && self.keyword.trim().toLowerCase() === c.keyword.trim().toLowerCase() ? 1 : 0;
    const title = [...tokens(`${c.title} ${c.keyword}`)].filter((w) => myTitle.has(w)).length;
    return { id: c.id, index, score: kw * 3 + same * 3 + title };
  });
  return scored.filter((x) => x.score > 0).sort((a, b) => b.score - a.score || a.index - b.index).slice(0, take).map((x) => x.id);
}
