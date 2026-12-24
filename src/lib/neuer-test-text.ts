/** „Neuer Test: …“; die Punktzahl wird nur ergänzt, wenn der Titel sie nicht schon nennt (kein „69/100 Punkte – 69/100 Punkte“). Der Wert bleibt `totalScore`. */
export function neuerTestText(title: string, totalScore: number): string {
  const imTitel = new RegExp(`\\b${totalScore}\\s*/\\s*100\\b`).test(title);
  return imTitel ? `Neuer Test: ${title}` : `Neuer Test: ${title} – ${totalScore}/100 Punkte`;
}
