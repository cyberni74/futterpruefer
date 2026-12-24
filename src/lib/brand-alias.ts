/**
 * Schreibweisen und Produktlinien, die zu EINER Marke gehören (Schlüssel kleingeschrieben).
 * Wirkt auf Markenseiten, Markenfilter und Sitemap; die Tests behalten ihren Markennamen.
 */
const ALIASES: Record<string, string> = {
  "purina gourmet": "Purina",
  "purina pro plan": "Purina",
  "purina one": "Purina",
  "purina dentalife": "Purina",
  bosch: "Bosch",
};

export const canonicalBrand = (brand: string): string => {
  const b = brand.trim();
  return ALIASES[b.toLowerCase()] ?? b;
};

/**
 * Markenliste für die Filteroberfläche: Schreibweisen, die sich nur durch Groß-/Kleinschreibung unterscheiden
 * (z. B. Leonardo/LEONARDO), erscheinen einmal. Gezeigt wird die häufigste Schreibweise, bei Gleichstand die
 * nicht komplett großgeschriebene. Die Tests selbst und ihre Markennamen bleiben unverändert.
 */
export function brandFilterOptions(brands: readonly { brand: string; count?: number }[]): string[] {
  const groups = new Map<string, { name: string; count: number }[]>();
  for (const b of brands) {
    const name = canonicalBrand(b.brand);
    if (!name) continue;
    const key = name.toLowerCase();
    groups.set(key, [...(groups.get(key) ?? []), { name, count: b.count ?? 1 }]);
  }
  const pick = (list: { name: string; count: number }[]) => {
    const sum = new Map<string, number>();
    for (const x of list) sum.set(x.name, (sum.get(x.name) ?? 0) + x.count);
    return [...sum.entries()].sort((a, b) => b[1] - a[1] || Number(a[0] === a[0].toUpperCase()) - Number(b[0] === b[0].toUpperCase()) || a[0].localeCompare(b[0]))[0][0];
  };
  return [...groups.values()].map(pick).sort((a, b) => a.localeCompare(b, "de", { sensitivity: "base" }));
}
