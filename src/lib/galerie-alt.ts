/**
 * Alt-Texte der Galeriebilder auf Testseiten. Pflegbar in der Datenbank (layoutData):
 * - `galerieAlt`: Liste, Eintrag i gehört zum i-ten Galeriebild (leer = Standardtext)
 * - `dosierungsgrafikBeschreibung`: freigegebene Beschreibung der Dosierungsgrafik, gilt für Bild 4, wenn dort kein eigener Text steht
 */
const MAX_ALT = 300;

const text = (v: unknown) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, MAX_ALT) : "");

export function galerieAltTexte(layoutData: unknown, name: string, anzahl: number): string[] {
  const d = layoutData && typeof layoutData === "object" && !Array.isArray(layoutData) ? (layoutData as Record<string, unknown>) : {};
  const eigene = Array.isArray(d.galerieAlt) ? d.galerieAlt : [];
  const dosierung = text(d.dosierungsgrafikBeschreibung);
  return Array.from({ length: anzahl }, (_, i) => text(eigene[i]) || (i === 3 && dosierung ? dosierung : "") || `Detailansicht ${i + 1} von ${name}`);
}
