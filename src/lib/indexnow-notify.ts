import "server-only";
import { after } from "next/server";
import { submitIndexNow, type IndexNowChange } from "@/lib/indexnow";

/**
 * Meldet ausdrücklich bekannte Veröffentlichungsänderungen nach der Antwort an IndexNow.
 * Nur nach erfolgreichem DB-Write aufrufen. Blockiert und bricht das Speichern nie ab:
 * läuft über `after()` (nach der Antwort), hat einen kurzen Timeout und fängt alle Fehler.
 */
export function notifyIndexNow(changes: ReadonlyArray<{ url: string; change: IndexNowChange }>): void {
  if (!changes.length) return;
  const run = async () => {
    try {
      const r = await submitIndexNow(changes);
      if (r.skipped) console.log(`[indexnow] übersprungen: ${r.skipped}`);
      if (r.rejected.length) console.log(`[indexnow] abgelehnt: ${r.rejected.map((x) => `${String(x.input)} (${x.reason})`).join(", ")}`);
    } catch (e) {
      console.error("[indexnow] Fehler ignoriert", e);
    }
  };
  try {
    after(run);
  } catch {
    // Kein Request-Kontext für after(): trotzdem nicht blockierend ausführen.
    void run();
  }
}
